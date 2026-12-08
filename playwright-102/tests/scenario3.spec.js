const { test, expect } = require('./support/fixtures');
const { BASE_URL, data } = require('./support/env');
const { openPlayground, openDemo } = require('./support/helpers');

test.describe('Scenario 3 - Input Form Submit', () => {
  test('empty submit shows validation, valid submit shows success message', async ({ page }) => {
    const f = data.form;
    const nameInput = page.getByPlaceholder('Name', { exact: true });
    const submit = page.getByRole('button', { name: 'Submit' });

    await test.step('1. Open playground and click "Input Form Submit"', async () => {
      await openPlayground(page, BASE_URL);
      await openDemo(page, 'Input Form Submit', /input-form-demo/, expect);
    });

    await test.step('2-3. Submit empty form and assert the browser validation message', async () => {
      await submit.click();
      // HTML5 validation tooltip is not part of the DOM, so read it from the first invalid field.
      // Chromium words it "Please fill out this field." - the assignment says "fill in",
      // so both wordings are accepted.
      const msg = await nameInput.evaluate((el) => el.validationMessage);
      expect(msg).toMatch(/Please fill (in|out) this field\./);
      await expect(nameInput).toHaveJSProperty('validity.valueMissing', true);
    });

    await test.step('4-6. Fill every field, choose country by visible text, submit', async () => {
      // retried as a block in case the form was not hydrated when the first attempt typed
      await expect(async () => {
        await nameInput.fill(f.name);
        await page.getByPlaceholder('Email', { exact: true }).fill(f.email);
        await page.getByPlaceholder('Password', { exact: true }).fill(f.password);
        await page.getByPlaceholder('Company', { exact: true }).fill(f.company);
        await page.getByPlaceholder('Website', { exact: true }).fill(f.website);
        // "using the text property" == select by visible label
        await page.locator('select[name="country"]').selectOption({ label: f.country });
        await page.getByPlaceholder('City', { exact: true }).fill(f.city);
        await page.getByPlaceholder('Address 1', { exact: true }).fill(f.address1);
        await page.getByPlaceholder('Address 2', { exact: true }).fill(f.address2);
        await page.getByPlaceholder('State', { exact: true }).fill(f.state);
      await page.getByPlaceholder('Zip code', { exact: true }).fill(f.zip);
        await submit.click();
        await expect(page.getByText('Thanks for contacting us, we will get back to you shortly.')).toBeVisible({ timeout: 3000 });
      }).toPass({ timeout: 30_000 });
    });

    await test.step('7. Success message is displayed', async () => {
      await expect(
        page.getByText('Thanks for contacting us, we will get back to you shortly.')
      ).toBeVisible();
    });
  });
});
