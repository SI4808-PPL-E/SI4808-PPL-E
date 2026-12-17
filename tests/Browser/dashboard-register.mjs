import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import process from 'node:process';
import { setTimeout as delay } from 'node:timers/promises';

const { JOBMATE_PLAYWRIGHT_MODULE, LOAD_FIXTURE, LOAD_OPCACHE, LOAD_PASSWORD, LOAD_PORT, LOAD_PROFILE, LOAD_RUN_ID, LOAD_SUMMARY } =
    process.env;
const port = Number(LOAD_PORT);
assert(
    LOAD_PROFILE === 'browser' && Number.isInteger(port) && port >= 1024 && port <= 65532 && /^[a-f0-9]{32}$/.test(LOAD_RUN_ID),
    'Use the JobMate local QA launcher.',
);
const origin = `http://127.0.0.1:${port}`;
const load = createRequire(import.meta.url);
const { chromium } = load(JOBMATE_PLAYWRIGHT_MODULE);
const { version: playwright } = load(`${JOBMATE_PLAYWRIGHT_MODULE}/package.json`);
const accounts = JSON.parse(await readFile(LOAD_FIXTURE, 'utf8'));
const roles = ['Admin', 'Klien', 'Freelancer'];
const viewport = { width: 390, height: 844 };
const repeats = 3;
const observationMs = 4000;

async function navigate(page, route) {
    const response = await page.goto(route, { waitUntil: 'load' });
    assert.equal(response?.status(), 200, `${route} must return HTTP 200`);
    assert.equal(page.url(), `${origin}${route}`);
    assert.equal(response.headers()['x-jobmate-load-run'], LOAD_RUN_ID, 'Unexpected QA worker');
    assert.equal(response.headers()['x-qa-opcache'], LOAD_OPCACHE);
}

function collectMetrics() {
    const start = (type, callback) => {
        const observer = new PerformanceObserver((list) => callback(list.getEntries()));
        observer.observe({ type, buffered: true });
        return () => callback(observer.takeRecords());
    };
    let lcp = null;
    let cls = 0;
    let windowStart = -Infinity;
    let previousShift = -Infinity;
    let windowScore = 0;
    const flushLcp = start('largest-contentful-paint', (entries) => {
        if (entries.length) lcp = entries.at(-1).startTime;
    });
    const flushCls = start('layout-shift', (entries) => {
        for (const entry of entries) {
            if (entry.hadRecentInput) continue;
            // CLS is the largest session window, not the sum of all shifts.
            if (entry.startTime - previousShift >= 1000 || entry.startTime - windowStart >= 5000) {
                windowStart = entry.startTime;
                windowScore = 0;
            }
            windowScore += entry.value;
            previousShift = entry.startTime;
            cls = Math.max(cls, windowScore);
        }
    });
    globalThis.readJobmateVitals = () => {
        flushLcp();
        flushCls();
        return { lcp, cls };
    };
}

async function sample(browser, role) {
    const context = await browser.newContext({ baseURL: origin, viewport, deviceScaleFactor: 1, colorScheme: 'light', serviceWorkers: 'block' });
    try {
        // Playwright routing disables HTTP cache and keeps the QA header off external requests.
        await context.route('**/*', async (route) => {
            const request = route.request();
            if (new URL(request.url()).origin === origin) {
                await route.continue({ headers: { ...request.headers(), 'x-jobmate-load-run': LOAD_RUN_ID } });
            } else if (request.isNavigationRequest()) {
                await route.abort();
            } else {
                await route.continue();
            }
        });

        if (role) {
            const { email } = accounts.find((account) => account.role === role.toLowerCase());
            const login = await context.newPage();
            await navigate(login, '/login');
            await login.locator('#email').fill(email);
            await login.locator('#password').fill(LOAD_PASSWORD);
            await Promise.all([login.waitForURL(`${origin}/dashboard`), login.locator('button[type=submit]').click()]);
            await login.close();
        }

        const page = await context.newPage();
        await page.addInitScript(collectMetrics);
        const route = role ? '/dashboard' : '/register';
        await navigate(page, route);
        await page.getByRole('heading', { level: 1 }).first().waitFor();
        if (role) {
            const actual = await page.locator('[data-page]').evaluate((node) => JSON.parse(node.getAttribute('data-page')).props.role);
            assert.equal(actual, role, 'Dashboard role mismatch');
        }
        await delay(observationMs);
        const { lcp, cls } = await page.evaluate(() => globalThis.readJobmateVitals());

        if (role) {
            assert(Number.isFinite(lcp) && lcp > 0, `${role} Dashboard did not report LCP`);
        } else {
            assert(Number.isFinite(cls) && cls >= 0, 'Registration did not report CLS');
            await page.getByRole('button', { name: /Saya seorang talenta/ }).press('Enter');
            await page.getByRole('heading', { name: 'Daftar untuk mulai bekerja' }).waitFor();
            const email = page.getByLabel('Alamat Email');
            await email.fill('browser-qa@jobmate.invalid');
            assert.equal(await email.inputValue(), 'browser-qa@jobmate.invalid');
        }

        return role ? Number(lcp.toFixed(2)) : Number(cls.toFixed(4));
    } finally {
        await context.close();
    }
}

const browser = await chromium.launch();
try {
    const result = {
        playwright,
        chromium: browser.version(),
        viewport,
        opcache: LOAD_OPCACHE,
        httpCache: 'disabled',
        observationMsAfterLoad: observationMs,
        dashboardLcpMs: {},
        registerCls: [],
    };
    for (let i = 0; i < repeats; i++) {
        for (const role of roles) {
            (result.dashboardLcpMs[role] ??= []).push(await sample(browser, role));
        }
        result.registerCls.push(await sample(browser));
    }
    await writeFile(LOAD_SUMMARY, `${JSON.stringify(result, null, 2)}\n`);
    console.log(JSON.stringify(result));
} finally {
    await browser.close();
}
