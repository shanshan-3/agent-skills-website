const { test, expect } = require('@playwright/test');

test('resources page searches and filters by topic', async ({ page }) => {
  await page.goto('/resources');
  await expect(page.getByRole('heading', { name: 'Resources' })).toBeVisible();
  await expect(page.getByRole('link', { name: /DevDocs API Documentation/ })).toBeVisible();

  await page.getByLabel('Search resources').fill('tailwind');
  await expect(page.getByRole('link', { name: /Installing Tailwind CSS with Vite/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /DevDocs API Documentation/ })).toHaveCount(0);

  await page.getByLabel('Search resources').fill('');
  await page.getByLabel('Filter resources by category').selectOption('UI Libraries');
  await expect(page.getByRole('link', { name: /ra-ui/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /DevDocs API Documentation/ })).toHaveCount(0);
});

test('/ focuses resource search', async ({ page }) => {
  await page.goto('/resources');
  const search = page.getByLabel('Search resources');
  await expect.poll(async () => {
    await page.keyboard.press('/');
    return search.evaluate((el) => document.activeElement === el);
  }, { timeout: 5000 }).toBe(true);
  await search.fill('tailwind');
  await expect(page.getByRole('link', { name: /Installing Tailwind CSS with Vite/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /DevDocs API Documentation/ })).toHaveCount(0);
});

test('topic page cross-links matching resources', async ({ page }) => {
  await page.goto('/topic/mobile-expo');
  await expect(page.getByRole('heading', { level: 2, name: 'Resources' })).toBeVisible();
  await expect(page.getByRole('link', { name: /ra-ui/ })).toBeVisible();
});

test('resources.json is served and skills outputs stay pure', async ({ request }) => {
  const resourcesJson = await (await request.get('/skills/resources.json')).json();
  expect(resourcesJson.resources.length).toBeGreaterThan(0);
  expect(resourcesJson.resources[0]).toHaveProperty('url');
  expect(resourcesJson.resources.map((r) => r.url)).toContain('https://jellykit.dev/');

  for (const url of ['https://cleverhumanizer.ai/', 'https://quillbot.com/', 'https://www.perplexity.ai/']) {
    const resource = resourcesJson.resources.find((r) => r.url === url);
    expect(resource, url).toBeDefined();
    expect(resource.topics).toEqual(['Writing & Copy']);
  }

  const skillsJson = await (await request.get('/skills/skills.json')).json();
  expect(skillsJson.resources).toBeUndefined();

  const llms = await (await request.get('/skills/llms.txt')).text();
  expect(llms).toContain('## Resources');
  expect(llms).toContain('https://jellykit.dev/');
});
