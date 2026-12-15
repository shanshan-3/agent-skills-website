const { test, expect } = require('@playwright/test');
const crypto = require('node:crypto');

test('packs directory navigates to a pack page with install command', async ({ page }) => {
  await page.goto('/packs');
  await expect(page.getByRole('heading', { name: 'Packs' })).toBeVisible();
  await page.getByRole('link', { name: /Mobile & Expo/ }).click();
  await expect(page).toHaveURL(/\/p\/mobile-expo$/);
  await expect(page.getByRole('heading', { name: 'Mobile & Expo' })).toBeVisible({ timeout: 15000 });
  await expect(page.getByText(/npx skills add .*\/p\/mobile-expo/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'animate-expo' })).toBeVisible();
});

test('/ is ignored on a page without a search input', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (err) => errors.push(err));
  await page.goto('/packs');
  await page.keyboard.press('/');
  await expect(page.getByRole('heading', { name: 'Packs' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('well-known indexes are served in v0.2.0 shape', async ({ request }) => {
  const root = await (await request.get('/skills/.well-known/agent-skills/index.json')).json();
  expect(root.$schema).toBe('https://schemas.agentskills.io/discovery/0.2.0/schema.json');
  expect(root.skills.length).toBeGreaterThan(0);
  for (const entry of root.skills) {
    expect(entry.type).toBe('archive');
    expect(entry.description.length).toBeLessThanOrEqual(1024);
    expect(entry.digest).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(entry.url).toMatch(/^artifacts\/.+\.tar\.gz$/);
  }
  const artifact = await request.get(`/skills/.well-known/agent-skills/${root.skills[0].url}`);
  expect(artifact.ok()).toBeTruthy();
  const body = await artifact.body();
  expect(`sha256:${crypto.createHash('sha256').update(body).digest('hex')}`).toBe(root.skills[0].digest);

  const pack = await (await request.get('/skills/p/mobile-expo/.well-known/agent-skills/index.json')).json();
  expect(pack.skills.map((s) => s.name)).toContain('animate-expo');
});

test('off-domain skills are pruned from UI & Design Craft and Security & Audits packs', async ({ request }) => {
  const ui = await (await request.get('/skills/p/ui-design-craft/.well-known/agent-skills/index.json')).json();
  const uiNames = ui.skills.map((s) => s.name);
  for (const pruned of ['improve-codebase-architecture', 'grill-me', 'supabase-postgres-best-practices']) {
    expect(uiNames).not.toContain(pruned);
  }
  expect(uiNames).toContain('impeccable');

  const security = await (await request.get('/skills/p/security-audits/.well-known/agent-skills/index.json')).json();
  const securityNames = security.skills.map((s) => s.name);
  for (const pruned of ['impeccable', 'improve-animations', 'readme-gen']) {
    expect(securityNames).not.toContain(pruned);
  }
  expect(securityNames).toContain('owasp-security');
});

test('per-skill scoped well-known index resolves for local skills', async ({ request }) => {
  const index = await (await request.get('/skills/s/design/.well-known/agent-skills/index.json')).json();
  expect(index.skills.map((s) => s.name)).toEqual(['design']);
  const entry = index.skills[0];
  expect(entry.digest).toMatch(/^sha256:[a-f0-9]{64}$/);
  const artifact = await request.get(`/skills/s/design/.well-known/agent-skills/${entry.url}`);
  expect(artifact.ok()).toBeTruthy();
});

test('discovery exists only under the /skills prefix, not at the root', async ({ request }) => {
  for (const url of ['/.well-known/agent-skills/index.json', '/skills.json', '/llms.txt']) {
    expect((await request.get(url)).status(), url).toBe(404);
  }
});

test('skills.json and llms.txt are emitted', async ({ request }) => {
  const skillsJson = await (await request.get('/skills/skills.json')).json();
  expect(skillsJson.skills.length).toBeGreaterThan(0);
  expect(skillsJson.packs.map((p) => p.slug)).toContain('mobile-expo');
  expect(skillsJson.resources).toBeUndefined();

  const llms = await (await request.get('/skills/llms.txt')).text();
  expect(llms).toContain('## Packs');
  expect(llms).toContain('/p/mobile-expo');
});
