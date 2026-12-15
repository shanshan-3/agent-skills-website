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

test('pack filter narrows catalog and combines with search', async ({ page }) => {
  await page.getByLabel('Filter by pack').selectOption('mobile-expo');
  await expect(page.getByText('animate-expo', { exact: true })).toBeVisible();
  await expect(page.getByText('antislop', { exact: true })).toHaveCount(0);

  await page.getByLabel('Search skills').fill('react');
  await expect(page.getByText('react-navigation', { exact: true })).toBeVisible();
  await expect(page.getByText('impeccable', { exact: true })).toHaveCount(0);
  await expect(page.getByText('design-taste-frontend', { exact: true })).toHaveCount(0);

  await page.getByLabel('Search skills').fill('');
  await page.getByLabel('Filter by topic').selectOption('ui-design');
  await expect(page.getByText('animate-expo', { exact: true })).toBeVisible();
  await expect(page.getByText('react-native-best-practices', { exact: true })).toHaveCount(0);
  await expect(page.getByText('prototype', { exact: true })).toHaveCount(0);

  await page.getByLabel('Filter by pack').selectOption('');
  await page.getByLabel('Filter by topic').selectOption('');
  await expect(page.getByText('antislop', { exact: true })).toBeVisible();
  await expect(page.getByText('prototype', { exact: true })).toBeVisible();
});

test('theme toggle persists across reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
});
