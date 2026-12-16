const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
});

test('skill card links to detail page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'animate-expo' }).click();
  await expect(page).toHaveURL(/\/skills\/animate-expo$/);
});

test('detail page renders SKILL.md, install command, copy and download', async ({ page }) => {
  await page.goto('/skills/skills/animate-expo');
  await expect(page.getByRole('heading', { level: 1, name: 'animate-expo' })).toBeVisible();
  await expect(page.getByText('Building Animations in Expo')).toBeVisible();
  await expect(page.getByText('npx skills add emilkowalski/skills --skill animate-expo')).toBeVisible();

  await page.getByRole('button', { name: 'Copy install command' }).click();
  await expect(page.getByRole('button', { name: 'Copy install command' })).toHaveText('Copied');
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toBe('npx skills add emilkowalski/skills --skill animate-expo');

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download SKILL.md' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('SKILL.md');
});

test('file tree previews bundled markdown files', async ({ page }) => {
  await page.goto('/skills/skills/animate-expo');
  await page.getByRole('button', { name: 'RECIPES.md', exact: true }).click();
  await expect(page.getByText('Expo Animation Recipes')).toBeVisible();
  await page.getByRole('button', { name: 'SKILL.md', exact: true }).click();
  await expect(page.getByRole('region', { name: 'File preview' }).getByText('Building Animations in Expo')).toBeVisible();
});

test('companion markdown preview keeps its frontmatter; only SKILL.md is stripped', async ({ page }) => {
  await page.goto('/skills/skills/react-navigation');
  await page.getByRole('button', { name: 'references/bottom-tabs.md', exact: true }).click();
  await expect(page.getByText('title: Bottom Tabs')).toBeVisible();
});

test('local skill falls back to well-known install URL and warns about scripts', async ({ page }) => {
  await page.goto('/skills/skills/design');
  await expect(page.getByText(/npx skills add .*\/s\/design/)).toBeVisible();
  await expect(page.getByText(/includes executable/)).toBeVisible();
});

test('spec table renders Compatibility, Source, and Files only', async ({ page }) => {
  await page.goto('/skills/skills/antislop');
  await expect(page.getByText('Compatibility')).toBeVisible();
  await expect(page.getByText('Claude · Cursor · Codex · AGY')).toBeVisible();
  await expect(page.getByText('Allowed tools')).toHaveCount(0);
  await expect(page.getByText('Metadata')).toHaveCount(0);
});
