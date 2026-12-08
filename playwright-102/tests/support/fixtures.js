// Custom `page` fixture.
//  - PW_MODE=cdp   -> connects to a TestMu AI cloud browser and reports pass/fail to the dashboard
//  - PW_MODE=local -> launches Chromium locally and saves video, trace and a final screenshot
//                     into the test output folder (picked up by HyperExecute's uploadArtefacts)
const { test: base, expect, chromium } = require('@playwright/test');
const { MODE } = require('./env');

const playwrightClientVersion = require('@playwright/test/package.json').version;

function buildWsEndpoint(testName) {
  const { LT_USERNAME, LT_ACCESS_KEY } = process.env;
  if (!LT_USERNAME || !LT_ACCESS_KEY) {
    throw new Error('LT_USERNAME and LT_ACCESS_KEY must be set when PW_MODE=cdp');
  }
  const capabilities = {
    browserName: process.env.PW_BROWSER || 'Chrome', // Chrome | MicrosoftEdge | pw-chromium | pw-firefox | pw-webkit
    browserVersion: process.env.PW_BROWSER_VERSION || 'latest',
    'LT:Options': {
      platform: process.env.PW_PLATFORM || 'Windows 10',
      build: process.env.LT_BUILD || 'Playwright 102 Assignment',
      name: testName,
      user: LT_USERNAME,
      accessKey: LT_ACCESS_KEY,
      // Required by the assignment: network logs, video, screenshots, console logs
      network: true,
      video: true,
      visual: true,
      console: true,
      playwrightClientVersion,
    },
  };
  return `wss://cdp.lambdatest.com/playwright?capabilities=${encodeURIComponent(JSON.stringify(capabilities))}`;
}

async function markStatus(page, status, remark) {
  await page.evaluate(() => {},
    `lambdatest_action: ${JSON.stringify({ action: 'setTestStatus', arguments: { status, remark } })}`);
}

const test = base.extend({
  page: async ({}, use, testInfo) => {
    const isCloud = MODE === 'cdp';
    const label = isCloud ? process.env.PW_PLATFORM || 'Windows 10' : process.platform;
    const testName = `${testInfo.title} [${label}]`;

    const browser = isCloud
      ? await chromium.connect({ wsEndpoint: buildWsEndpoint(testName), timeout: 120_000 })
      : await chromium.launch({
          headless: true,
          // optional: use an already-installed browser instead of the Playwright download
          executablePath: process.env.PW_EXECUTABLE_PATH || undefined,
          args: process.env.PW_CHROMIUM_ARGS ? process.env.PW_CHROMIUM_ARGS.split(' ') : [],
        });

    const context = await browser.newContext({
      viewport: { width: 1366, height: 768 },
      ...(isCloud ? {} : { recordVideo: { dir: testInfo.outputPath('video') } }),
    });
    if (!isCloud) await context.tracing.start({ screenshots: true, snapshots: true });

    const page = await context.newPage();

    await use(page); // ---- the test body runs here ----

    const passed = testInfo.status === testInfo.expectedStatus;
    if (isCloud) {
      try {
        await markStatus(page, passed ? 'passed' : 'failed',
          passed ? 'Assertions passed' : (testInfo.error?.message || 'Test failed').slice(0, 250));
      } catch (e) { /* session may already be gone */ }
    } else {
      await page.screenshot({ path: testInfo.outputPath('final.png'), fullPage: true }).catch(() => {});
      await context.tracing.stop({ path: testInfo.outputPath('trace.zip') }).catch(() => {});
    }
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  },
});

module.exports = { test, expect };
