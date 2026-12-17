const { test, expect } = require('@playwright/test');

test.use({ viewport: { width: 390, height: 844 } });

test('mobile sidebar drawer opens, navigates, and closes', async ({ page }) => {
  await page.goto('/');

  const openBtn = page.getByRole('button', { name: 'Open navigation menu' });
  await expect(openBtn).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Navigation menu' })).toHaveCount(0);

  await openBtn.click();
  const dialog = page.getByRole('dialog', { name: 'Navigation menu' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('link', { name: /Catalog/ })).toBeVisible();
  await expect(dialog.getByRole('link', { name: /Packs/ })).toBeVisible();
  await expect(dialog.getByRole('link', { name: /Resources/ })).toBeVisible();

  await dialog.getByRole('link', { name: /Packs/ }).click();
  await expect(page).toHaveURL(/\/packs$/);
  await expect(page.getByRole('dialog', { name: 'Navigation menu' })).toHaveCount(0);
});

test('Escape closes mobile sidebar drawer', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await expect(page.getByRole('dialog', { name: 'Navigation menu' })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Navigation menu' })).toHaveCount(0);
});

test('mobile catalog filters align in a 2+1 grid and clear cleanly', async ({ page }) => {
  await page.goto('/');

  const topicSelect = page.getByLabel('Filter by topic');
  const packSelect = page.getByLabel('Filter by pack');
  const repoSelect = page.getByLabel('Filter by source repo');

  const [topicBox, packBox, repoBox] = await Promise.all([
    topicSelect.boundingBox(),
    packSelect.boundingBox(),
    repoSelect.boundingBox(),
  ]);

  expect(Math.abs(topicBox.y - packBox.y)).toBeLessThanOrEqual(2);
  expect(Math.abs(topicBox.width - packBox.width)).toBeLessThanOrEqual(2);
  expect(repoBox.y).toBeGreaterThan(topicBox.y + topicBox.height - 2);
  expect(Math.abs(repoBox.width - (packBox.x + packBox.width - topicBox.x))).toBeLessThanOrEqual(2);

  await expect(page.getByRole('button', { name: 'Clear filters' })).toHaveCount(0);
  await topicSelect.selectOption('mobile-expo');
  await expect(page.getByRole('button', { name: 'Clear filters' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(topicSelect).toHaveValue('');
  await expect(page.getByRole('button', { name: 'Clear filters' })).toHaveCount(0);
});

test('mobile skill detail keeps install command readable above action buttons', async ({ page }) => {
  await page.goto('/skills/skills/animate-expo');

  const cmd = page.locator('code', { hasText: 'npx skills add emilkowalski/skills --skill animate-expo' });
  const copyBtn = page.getByRole('button', { name: 'Copy install command' });
  const copyMdBtn = page.getByRole('button', { name: 'Copy SKILL.md' });

  const [cmdBox, copyBox, copyMdBox] = await Promise.all([
    cmd.boundingBox(),
    copyBtn.boundingBox(),
    copyMdBtn.boundingBox(),
  ]);

  expect(cmdBox.width).toBeGreaterThan(200);
  expect(Math.abs(cmdBox.y + cmdBox.height / 2 - (copyBox.y + copyBox.height / 2))).toBeLessThanOrEqual(4);
  expect(copyMdBox.y).toBeGreaterThan(cmdBox.y + cmdBox.height);
});
