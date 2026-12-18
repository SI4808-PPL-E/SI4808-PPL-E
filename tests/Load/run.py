import argparse
import base64
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import socket
import subprocess
import tempfile
import time
import urllib.request


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def run():
    parser = argparse.ArgumentParser(description='JobMate QA on disposable loopback PostgreSQL.')
    parser.add_argument('profile', choices=['smoke', 'arrival', 'browser'])
    parser.add_argument('--opcache', choices=['on', 'off'], default='on')
    parser.add_argument('--k6', default='k6')
    parser.add_argument('--playwright-module', type=Path)
    parser.add_argument('--port', type=int, default=19470)
    args = parser.parse_args()
    if not 1024 <= args.port <= 65532:
        parser.error('Specify a base port between 1024 and 65532.')
    browser = args.profile == 'browser'
    playwright = args.playwright_module.resolve() if args.playwright_module else None
    executable = shutil.which('node' if browser else args.k6)
    if browser and (not executable or not playwright or not (playwright / 'package.json').is_file()):
        parser.error('Install Node and pass --playwright-module with the directory of the installed playwright package.')
    if not browser and not executable:
        parser.error('Install k6 or pass --k6 with the executable path.')

    source = Path(__file__).resolve().parent
    root = source.parents[1]
    os.chdir(root)
    if not (root / 'vendor/autoload.php').is_file() or not (root / 'public/build/manifest.json').is_file():
        parser.error('Run composer install and npm run build in this checkout before starting the QA runner.')

    workers = 1 if browser else 4
    for port in range(args.port, args.port + workers):
        with socket.socket() as sock:
            sock.bind(('127.0.0.1', port))

    git_dir = subprocess.check_output(['git', 'rev-parse', '--absolute-git-dir'], text=True).strip()
    output = Path(tempfile.mkdtemp(prefix='jobmate-load-', dir=git_dir))
    storage = output / 'storage'
    for child in ('framework/views', 'framework/sessions', 'framework/cache', 'logs'):
        (storage / child).mkdir(parents=True)
    run_id = secrets.token_hex(16)
    password = secrets.token_urlsafe(32)
    env = dict(os.environ, APP_ENV='testing', DB_CONNECTION='pgsql', DB_URL='', DB_HOST='127.0.0.1',
               DB_DATABASE='postgres', APP_KEY='base64:'+base64.b64encode(secrets.token_bytes(32)).decode(),
               APP_DEBUG='false', DEBUGBAR_ENABLED='false', PULSE_ENABLED='false', BCRYPT_ROUNDS='4',
               JOBMATE_LOAD_RUN_ID=run_id, JOBMATE_LOAD_PASSWORD=password,
               APP_CONFIG_CACHE=str(output/'config.php'), APP_ROUTES_CACHE=str(output/'routes.php'),
               LARAVEL_STORAGE_PATH=str(storage), SESSION_DRIVER='database', SESSION_SECURE_COOKIE='false',
               SESSION_DOMAIN='', CACHE_STORE='database', QUEUE_CONNECTION='sync', MAIL_MAILER='array',
               LOG_CHANNEL='stderr', JOBMATE_LOAD_BROWSER='1' if browser else '0')
    env.pop('PHP_CLI_SERVER_WORKERS', None)

    php = ['php']
    if args.opcache == 'on':
        loaded = subprocess.run([*php, '-r', 'exit(extension_loaded("Zend OPcache") ? 0 : 1);'], check=False)
        if loaded.returncode:
            php += ['-d', 'zend_extension=opcache']
        php += ['-d', f'opcache.cache_id=jobmate-load-{args.port}']
    php += ['-d', f'opcache.enable_cli={int(args.opcache == "on")}']
    print(f'QA artifacts: {output}', flush=True)
    with (output/'prepare.log').open('wb') as log:
        fixture = json.loads(subprocess.check_output(['php', str(source/'qa.php')], env=env, stderr=log))
    name = fixture['database']
    if not re.fullmatch(r'jobmate_k6_[a-f0-9]{12}_uji', name):
        raise RuntimeError('Fixture did not report an isolated QA database.')
    (output/'accounts.json').write_text(json.dumps(fixture['accounts']), encoding='utf-8')
    env['DB_DATABASE'] = name
    print(f'QA database: {name}', flush=True)

    servers = []
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())
    try:
        env.pop('JOBMATE_LOAD_PASSWORD')
        for i in range(workers):
            with (output/f'worker-{i}.log').open('wb') as log:
                servers.append(subprocess.Popen([*php, '-S', f'127.0.0.1:{args.port+i}', '-t', 'public', str(source/'qa.php')],
                                                env=env, stdout=log, stderr=subprocess.STDOUT))
        for i, server in enumerate(servers):
            ready = urllib.request.Request(f'http://127.0.0.1:{args.port+i}/login', headers={'X-JobMate-Load-Run': run_id})
            for _ in range(15):
                if server.poll() is not None:
                    raise RuntimeError(f'QA worker {i} exited.')
                try:
                    with opener.open(ready, timeout=4) as probe:
                        if probe.headers.get('X-JobMate-Load-Run') == run_id:
                            if probe.headers.get('X-QA-Opcache') != args.opcache:
                                raise RuntimeError(f'QA worker {i} does not have the requested OPcache state.')
                            break
                except OSError:
                    time.sleep(0.3)
            else:
                raise RuntimeError(f'QA worker {i} did not become ready.')

        clean_env = {
            k: v for k, v in os.environ.items()
            if not k.upper().startswith(('K6_', 'HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY', 'DB_', 'PG'))
        }
        qa_env = dict(clean_env, LOAD_PROFILE=args.profile, LOAD_PORT=str(args.port), LOAD_RUN_ID=run_id,
                      LOAD_PASSWORD=password, LOAD_FIXTURE=str(output/'accounts.json'), LOAD_SUMMARY=str(output/'summary.json'),
                      LOAD_OPCACHE=args.opcache)
        if browser:
            qa_env['JOBMATE_PLAYWRIGHT_MODULE'] = str(playwright)
            return subprocess.run([executable, str(root/'tests/Browser/dashboard-register.mjs')], env=qa_env, timeout=240).returncode
        qa_env.update(K6_NO_USAGE_REPORT='true', K6_NO_COLOR='true')
        return subprocess.run([executable, 'run', '--quiet', str(source/'jobmate.js')], env=qa_env, timeout=240).returncode
    finally:
        for server in servers:
            server.terminate()
        for server in servers:
            server.wait(timeout=10)


if __name__ == '__main__':
    raise SystemExit(run())
