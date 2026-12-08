const { test, expect } = require('./support/fixtures');
const { BASE_URL, data } = require('./support/env');
const { openPlayground } = require('./support/helpers');

test.describe('Scenario 1 - Simple Form Demo', () => {
  test('message typed in "Enter Message" is shown under "Your Message:"', async ({ page }) => {
    // 4. variable holding the string value (can be overridden via TEST_MESSAGE env var)
    const message = data.message; // "Welcome to TestMu AI"

    await test.step('1. Open Selenium Playground', async () => {
      await openPlayground(page, BASE_URL);
      await expect(page.getByRole('heading', { name: 'Selenium Playground' })).toBeVisible();
    });

    await test.step('2. Click "Simple Form Demo"', async () => {
      await page.getByRole('link', { name: 'Simple Form Demo', exact: true }).click();
    });

    await test.step('3. URL contains "simple-form-demo"', async () => {
      await expect(page).toHaveURL(/simple-form-demo/);
      expect(page.url()).toContain('simple-form-demo');
      await page.waitForLoadState('networkidle'); // let React attach its handlers
    });

    // Steps 5-7 are retried together (toPass): if the page was not hydrated yet and the first
    // attempt wrote into the DOM only, the next attempt types and clicks again.
    await expect(async () => {
      await test.step('5. Enter the message using the variable', async () => {
        // "input#" - the page also has wrapper elements with id="user-message"
        await page.locator('input#user-message').fill(message);
      });

      await test.step('6. Click "Get Checked Value"', async () => {
        await page.getByRole('button', { name: 'Get Checked Value' }).click();
      });

      await test.step('7. Same message is displayed under "Your Message:"', async () => {
        await expect(page.locator('#message')).toHaveText(message, { timeout: 2000 });
      });
    }).toPass({ timeout: 30_000 });
  });
});
