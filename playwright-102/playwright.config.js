// @ts-check
const path = require('path');
const { defineConfig } = require('@playwright/test');

// Every Playwright process writes into its own folder so that parallel HyperExecute
// tasks that share a VM never wipe each other's artifacts.
const runId = process.env.PW_RUN_ID || String(process.pid);

module.exports = defineConfig({
  testDir: './tests',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1, // parallelism is handled by HyperExecute (one task per spec file)
  retries: 0, // HyperExecute retries failed tasks (retryOnFailure in the YAML)
  outputDir: path.join('test-results', `run-${runId}`),
  reporter: [
    ['list'],
    ['json', { outputFile: path.join('reports', `report-${runId}.json`) }],
    ['junit', { outputFile: path.join('reports', `junit-${runId}.xml`) }],
  ],
  use: {
    actionTimeout: 30_000,
    navigationTimeout: 60_000,
  },
});
