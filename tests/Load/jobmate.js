/* global __ENV */
import { check, fail } from 'k6';
import exec from 'k6/execution';
import http from 'k6/http';
import { Counter, Trend } from 'k6/metrics';

const { LOAD_PROFILE, LOAD_PORT, LOAD_FIXTURE, LOAD_RUN_ID, LOAD_PASSWORD, LOAD_SUMMARY, LOAD_OPCACHE } = __ENV;
const port = Number(LOAD_PORT);
const smoke = LOAD_PROFILE === 'smoke';
const vus = smoke ? 3 : 24;
const workers = 4;

if (!Number.isInteger(port) || port < 1024 || port > 65532 || !['smoke', 'arrival'].includes(LOAD_PROFILE) || !LOAD_RUN_ID) {
    throw new Error('Use the isolated JobMate load runner.');
}

const accounts = JSON.parse(open(LOAD_FIXTURE)).slice(0, vus);
const origin = (i) => `http://127.0.0.1:${port + (i % workers)}`;
const requestHeaders = { 'X-JobMate-Load-Run': LOAD_RUN_ID };
const routes = {
    admin: [
        ['admin_dashboard', '/dashboard'],
        ['verifikasi', '/admin/verifikasi'],
        ['analitik', '/admin/analitik'],
        ['kendala', '/admin/kendala'],
    ],
    klien: [
        ['klien_dashboard', '/dashboard'],
        ['lowongan_kelola', '/lowongan/kelola'],
        ['pelamar', '/pelamar'],
        ['proyek', '/proyek'],
        ['detail_proyek', '/proyek/:id'],
        ['tagihan', '/tagihan'],
    ],
    freelancer: [
        ['freelancer_dashboard', '/dashboard'],
        ['profil', '/profil/freelancer/edit'],
        ['lowongan', '/lowongan'],
        ['lamaran', '/lamaran'],
        ['dompet', '/dompet'],
    ],
};
const httpTime = new Trend('qa_http_ms', true);
const appTime = new Trend('qa_app_ms', true);
const sqlTime = new Trend('qa_sql_ms', true);
const routeSamples = new Counter('qa_route_samples');
const routeNames = Object.values(routes)
    .flat()
    .map(([name]) => name);

export const options = {
    scenarios: {
        read: smoke
            ? { executor: 'per-vu-iterations', vus, iterations: 6, maxDuration: '60s' }
            : { executor: 'constant-arrival-rate', rate: 6, timeUnit: '1s', duration: '25s', preAllocatedVUs: vus, maxVUs: vus },
    },
    setupTimeout: '120s',
    noCookiesReset: true,
    discardResponseBodies: true,
    systemTags: ['status', 'method', 'name', 'scenario', 'expected_response', 'check', 'error_code'],
    summaryTrendStats: ['med', 'p(95)', 'max'],
    thresholds: {
        checks: ['rate==1'],
        'http_req_failed{phase:read}': ['rate==0'],
        ...Object.fromEntries(routeNames.map((name) => [`qa_route_samples{name:${name}}`, [smoke ? 'count>0' : 'count>=0']])),
        ...(smoke ? {} : { dropped_iterations: ['count==0'], qa_http_ms: ['p(95)<2000'] }),
    },
};

export function setup() {
    const sessions = [];
    for (let start = 0; start < accounts.length; start += workers) {
        const wave = accounts.slice(start, start + workers).map(({ email }, i) => ({
            email,
            base: origin(start + i),
            jar: new http.CookieJar(),
        }));
        const forms = http.batch(
            wave.map(({ base, jar }) => ({
                method: 'GET',
                url: `${base}/login`,
                params: { jar, redirects: 0, headers: requestHeaders, tags: { phase: 'login', name: 'login_get' } },
            })),
        );
        const logins = http.batch(
            wave.map(({ base, email, jar }, i) => {
                const csrf = jar.cookiesForURL(base)['XSRF-TOKEN']?.[0];
                if (forms[i].status !== 200 || forms[i].headers['X-Jobmate-Load-Run'] !== LOAD_RUN_ID || !csrf) {
                    fail(`QA server or login form mismatch (${forms[i].status}).`);
                }
                return {
                    method: 'POST',
                    url: `${base}/login`,
                    body: { email, password: LOAD_PASSWORD },
                    params: {
                        jar,
                        redirects: 0,
                        headers: { ...requestHeaders, 'X-XSRF-TOKEN': decodeURIComponent(csrf) },
                        tags: { phase: 'login', name: 'login_post' },
                    },
                };
            }),
        );
        logins.forEach((result, i) => {
            if (result.status !== 302 || !result.headers.Location?.endsWith('/dashboard')) {
                fail(`QA login failed (${result.status}).`);
            }
            sessions.push(wave[i].jar.cookiesForURL(wave[i].base));
        });
    }
    return sessions;
}

export default function (sessions) {
    const i = exec.vu.idInTest - 1;
    const { role, project } = accounts[i];
    const base = origin(i);
    if (exec.vu.iterationInInstance === 0) {
        const jar = http.cookieJar();
        for (const [name, values] of Object.entries(sessions[i])) jar.set(base, name, values[0]);
    }
    const catalog = routes[role];
    const [name, template] = catalog[(exec.vu.iterationInInstance + Math.floor(i / 3)) % catalog.length];
    const result = http.get(`${base}${template.replace(':id', project)}`, {
        redirects: 0,
        timeout: '15s',
        responseType: 'text',
        headers: requestHeaders,
        tags: { phase: 'read', name },
    });
    const appMs = Number(result.headers['X-Qa-App-Ms']);
    const sqlMs = Number(result.headers['X-Qa-Sql-Ms']);
    routeSamples.add(1, { name });
    httpTime.add(result.timings.duration, { name });
    if (
        check(
            result,
            {
                'QA Inertia page': (response) =>
                    response.status === 200 &&
                    response.headers['X-Jobmate-Load-Run'] === LOAD_RUN_ID &&
                    response.headers['X-Qa-Opcache'] === LOAD_OPCACHE &&
                    appMs > 0 &&
                    Number.isFinite(sqlMs) &&
                    response.body.includes('data-page='),
            },
            { name },
        )
    ) {
        appTime.add(appMs, { name });
        sqlTime.add(sqlMs, { name });
    }
}

export function handleSummary(data) {
    const metric = (name) => data.metrics[name]?.values;
    return {
        [LOAD_SUMMARY]: JSON.stringify(data, null, 2),
        stdout: `${JSON.stringify({
            checks: metric('checks'),
            read_failures: metric('http_req_failed{phase:read}'),
            dropped: metric('dropped_iterations')?.count ?? 0,
            route_samples: Object.fromEntries(routeNames.map((name) => [name, metric(`qa_route_samples{name:${name}}`)?.count ?? 0])),
            http_ms: metric('qa_http_ms'),
            php_ms: metric('qa_app_ms'),
            sql_ms: metric('qa_sql_ms'),
        })}\n`,
    };
}
