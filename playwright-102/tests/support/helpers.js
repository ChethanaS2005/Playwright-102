// The playground pages are React-rendered. If Playwright types/clicks before React has attached
// its handlers, the value lands in the DOM but not in component state (empty result, dead buttons).
// So: open the page, wait until the network is idle, THEN interact.
async function openPlayground(page, baseUrl) {
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle');
}

// Click a link on the index page and wait for the new page to be ready.
async function openDemo(page, linkName, urlPattern, expect) {
  await page.getByRole('link', { name: linkName, exact: true }).click();
  await expect(page).toHaveURL(urlPattern);
  await page.waitForLoadState('networkidle');
}

module.exports = { openPlayground, openDemo };
