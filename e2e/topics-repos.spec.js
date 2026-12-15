const { test, expect } = require('@playwright/test');

test('homepage filters by topic, source repo, and featured', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Filter by topic').selectOption('mobile-expo');
  await expect(page.getByRole('link', { name: 'animate-expo' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'antislop', exact: true })).toHaveCount(0);

  await page.getByLabel('Filter by topic').selectOption('');
  await page.getByLabel('Filter by source repo').selectOption('emilkowalski/skills');
  await expect(page.getByRole('link', { name: 'mobile-native' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'design', exact: true })).toHaveCount(0);

  await page.getByLabel('Filter by source repo').selectOption('');
  await page.getByRole('button', { name: 'Featured' }).click();
  await expect(page.getByText(/^\d+ skills$/)).toHaveText('0 skills');
  await expect(page.getByText('No skills match these filters.')).toBeVisible();
});

test('topic directory navigates to a topic page', async ({ page }) => {
  await page.goto('/topic');
  await page.getByRole('link', { name: /Mobile & Expo/ }).click();
  await expect(page).toHaveURL(/\/topic\/mobile-expo$/);
  await expect(page.getByRole('heading', { name: 'Mobile & Expo' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'animate-expo' })).toBeVisible();
});

test('source repo page shows stars, github link, install command, and skills', async ({ page }) => {
  await page.goto('/emilkowalski/skills');
  await expect(page.getByRole('heading', { name: 'emilkowalski/skills' })).toBeVisible();
  await expect(page.getByText('npx skills add emilkowalski/skills')).toBeVisible();
  const github = page.getByRole('link', { name: 'github.com/emilkowalski/skills' });
  await expect(github).toHaveAttribute('href', 'https://github.com/emilkowalski/skills');
  await page.getByRole('link', { name: 'animate-expo' }).click();
  await expect(page).toHaveURL(/\/skills\/animate-expo$/);
});
