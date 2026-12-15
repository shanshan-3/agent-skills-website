const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('catalog home renders skills dark-first', async ({ page }) => {
  await expect(page.getByRole('heading', { name: /Agent Skills, curated/ })).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.getByText(/^\d+ skills$/)).toBeVisible();
});

test('/ focuses search and filters skills', async ({ page }) => {
  const search = page.getByLabel('Search skills');
  await expect.poll(async () => {
    await page.keyboard.press('/');
    return search.evaluate((el) => document.activeElement === el);
  }, { timeout: 5000 }).toBe(true);
  await search.fill('animate-expo');
  await expect(page.getByText('animate-expo', { exact: true })).toBeVisible();
  await expect(page.getByText('antislop', { exact: true })).toHaveCount(0);
});

test('theme toggle persists across reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
});
