const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const siteModule = pathToFileURL(path.join(__dirname, '..', 'lib', 'site.js')).href;
let cacheBust = 0;

async function loadSiteUrl(envValue) {
  const previous = process.env.NEXT_PUBLIC_SITE_URL;
  if (envValue === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
  else process.env.NEXT_PUBLIC_SITE_URL = envValue;
  try {
    const mod = await import(`${siteModule}?cachebust=${++cacheBust}`);
    return mod.SITE_URL;
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = previous;
  }
}

test('site URL falls back to the ADR-0003 production subpath URL when NEXT_PUBLIC_SITE_URL is unset', async () => {
  assert.equal(await loadSiteUrl(undefined), 'https://shanshannn.vercel.app/skills');
});

test('NEXT_PUBLIC_SITE_URL override wins over the production fallback', async () => {
  assert.equal(await loadSiteUrl('https://example.com/skills/'), 'https://example.com/skills');
});
