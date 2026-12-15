const { test, expect } = require('@playwright/test');

test('resources page searches and filters by topic', async ({ page }) => {
  await page.goto('/resources');
  await expect(page.getByRole('heading', { name: 'Resources' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'MDN Web Docs' })).toBeVisible();

  await page.getByLabel('Search resources').fill('react');
  await expect(page.getByRole('link', { name: 'React Docs' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'MDN Web Docs' })).toHaveCount(0);

  await page.getByLabel('Search resources').fill('');
  await page.getByLabel('Filter resources by topic').selectOption('UI & Design');
  await expect(page.getByRole('link', { name: 'React Docs' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Node.js Docs' })).toHaveCount(0);
});

test('topic page cross-links matching resources', async ({ page }) => {
  await page.goto('/topic/ui-design');
  await expect(page.getByRole('heading', { level: 2, name: 'Resources' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'React Docs' })).toBeVisible();
});

test('resources.json is served and skills outputs stay pure', async ({ request }) => {
  const resourcesJson = await (await request.get('/resources.json')).json();
  expect(resourcesJson.resources.length).toBeGreaterThan(0);
  expect(resourcesJson.resources[0]).toHaveProperty('url');

  const skillsJson = await (await request.get('/skills.json')).json();
  expect(skillsJson.resources).toBeUndefined();

  const llms = await (await request.get('/llms.txt')).text();
  expect(llms).toContain('## Resources');
  expect(llms).toContain('https://react.dev/');
});
