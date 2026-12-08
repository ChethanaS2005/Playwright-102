const { test, expect } = require('./support/fixtures');
const { BASE_URL, data } = require('./support/env');
const { openPlayground, openDemo } = require('./support/helpers');

test.describe('Scenario 2 - Drag & Drop Sliders', () => {
  test('slider "Default value 15" can be dragged to 95', async ({ page }) => {
    const target = data.sliderTarget; // 95

    await test.step('1. Open playground and click "Drag & Drop Sliders"', async () => {
      await openPlayground(page, BASE_URL);
      await openDemo(page, 'Drag & Drop Sliders', /drag-drop-range-sliders-demo/, expect);
    });

    // Find the slider whose initial value is 15 (works even if the DOM order changes)
    const sliders = page.locator('input[type="range"]');
    await expect(sliders.first()).toBeVisible();
    const values = await sliders.evaluateAll((els) => els.map((el) => el.value));
    const index = values.indexOf('15');
    expect(index, 'slider with default value 15 must exist').toBeGreaterThanOrEqual(0);
    const slider = sliders.nth(index);

    await test.step(`2. Drag the slider from 15 to ${target}`, async () => {
      await slider.scrollIntoViewIfNeeded();
      const { min, max } = await slider.evaluate((el) => ({ min: Number(el.min || 0), max: Number(el.max || 100) }));
      const box = await slider.boundingBox();
      expect(box).not.toBeNull();

      const xFor = (v) => box.x + ((v - min) / (max - min)) * box.width;
      const y = box.y + box.height / 2;

      await page.mouse.move(xFor(15), y);
      await page.mouse.down();
      await page.mouse.move(xFor(target), y, { steps: 20 });
      await page.mouse.up();

      // Pixel maths can be off by one or two - nudge with the keyboard until exact.
      for (let i = 0; i < 10; i++) {
        const current = Number(await slider.inputValue());
        if (current === target) break;
        await slider.press(current < target ? 'ArrowRight' : 'ArrowLeft');
      }
    });

    await test.step(`3. Range value shows ${target}`, async () => {
      await expect(slider).toHaveValue(String(target));
      // the little teal badge under the slider
      await expect(page.getByText(String(target), { exact: true }).first()).toBeVisible();
    });
  });
});
