const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { syncSkills, parseFrontmatter } = require('../scripts/sync-skills');

function skillMd(name, description, extra = '') {
  return `---\nname: ${name}\ndescription: ${description}\n${extra}---\n\n# ${name}\nBody.\n`;
}

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'skills-fixture-'));
  const skillsRoot = path.join(root, 'skills');
  const put = (slug, files) => {
    for (const [rel, body] of Object.entries(files)) {
      const p = path.join(skillsRoot, slug, rel);
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, body);
    }
  };
  put('alpha', {
    'SKILL.md': skillMd('alpha', 'Alpha skill', 'license: MIT\n'),
    'scripts/run.js': 'console.log(1)\n',
    '.env': 'SECRET=1\n',
    '.git/config': '[core]\n',
    'references/guide.md': '# Guide\n',
  });
  put('beta', { 'SKILL.md': skillMd('beta', 'Beta local skill') });
  put('gamma', { 'SKILL.md': skillMd('gamma', 'Gamma skill') });

  const lockfilePath = path.join(root, '.skill-lock.json');
  fs.writeFileSync(lockfilePath, JSON.stringify({
    version: 3,
    skills: {
      alpha: { source: 'o/r', sourceType: 'github', installedAt: '2026-01-01T00:00:00Z', updatedAt: '2026-02-01T00:00:00Z' },
      gamma: { source: 'x/y', sourceType: 'github', installedAt: '2026-01-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
    },
  }));

  const curation = {
    skills: {
      gamma: { featured: true, note: 'Owner pick', topics: ['Engineering'] },
      beta: { sourceRepo: '' },
    },
    packs: [],
    resources: {},
  };
  const curationPath = path.join(root, 'curation.json');
  fs.writeFileSync(curationPath, JSON.stringify(curation, null, 2));
  return { root, skillsRoot, lockfilePath, curationPath, curation };
}

async function run(overrides = {}) {
  const f = fixture();
  const outPath = path.join(f.root, 'data', 'catalog.json');
  const catalog = await syncSkills({
    skillsRoot: f.skillsRoot,
    lockfilePath: f.lockfilePath,
    curationPath: f.curationPath,
    outPath,
    fetchStars: async (repo) => {
      if (repo === 'o/r') return 42;
      throw new Error('rate limited');
    },
    cachedStars: { 'x/y': 7 },
    ...overrides,
  });
  return { ...f, outPath, catalog };
}

test('sync includes locked and lockfile-less skills', async () => {
  const { catalog } = await run();
  assert.deepEqual(catalog.skills.map((s) => s.slug).sort(), ['alpha', 'beta', 'gamma']);
  const bySlug = Object.fromEntries(catalog.skills.map((s) => [s.slug, s]));
  assert.equal(bySlug.alpha.sourceRepo, 'o/r');
  assert.equal(bySlug.alpha.stars, 42);
  assert.equal(bySlug.beta.sourceRepo, null);
  assert.equal(bySlug.gamma.sourceRepo, 'x/y');
  assert.equal(bySlug.gamma.stars, 7, 'falls back to cached stars when fetch fails');
  assert.equal(bySlug.gamma.featured, true);
  assert.equal(bySlug.gamma.note, 'Owner pick');
  assert.deepEqual(bySlug.gamma.topics, ['Engineering']);
});

test('sync strips .git and .env files and flags scripts/', async () => {
  const { catalog } = await run();
  const bySlug = Object.fromEntries(catalog.skills.map((s) => [s.slug, s]));
  assert.equal(bySlug.alpha.hasScripts, true);
  assert.equal(bySlug.beta.hasScripts, false);
  assert.ok(bySlug.alpha.files.includes('scripts/run.js'));
  assert.ok(bySlug.alpha.files.includes('references/guide.md'));
  assert.ok(!bySlug.alpha.files.some((f) => f.startsWith('.git/') || f === '.env'));
});

test('sync never overwrites the Curation Manifest', async () => {
  const { catalog, curationPath, curation } = await run();
  assert.equal(fs.readFileSync(curationPath, 'utf8'), JSON.stringify(curation, null, 2));
  assert.ok(catalog.skills.length > 0);
});

test('catalog is sorted by featured, then stars, then lockfile date', async () => {
  const { catalog } = await run();
  assert.deepEqual(catalog.skills.map((s) => s.slug), ['gamma', 'alpha', 'beta']);
});

test('sync writes catalog.json to outPath', async () => {
  const { outPath, catalog } = await run();
  assert.deepEqual(JSON.parse(fs.readFileSync(outPath, 'utf8')), catalog);
});

test('parseFrontmatter handles unquoted colons in descriptions', () => {
  const { data } = parseFrontmatter('---\nname: x\ndescription: Use when: building things\n---\nBody\n');
  assert.equal(data.name, 'x');
  assert.equal(data.description, 'Use when: building things');
});

test('curation sourceRepo override wins over lockfile', async () => {
  const f = fixture();
  const curation = JSON.parse(fs.readFileSync(f.curationPath, 'utf8'));
  curation.skills.beta = { sourceRepo: 'me/mine' };
  fs.writeFileSync(f.curationPath, JSON.stringify(curation, null, 2));
  const catalog = await syncSkills({
    skillsRoot: f.skillsRoot,
    lockfilePath: f.lockfilePath,
    curationPath: f.curationPath,
    outPath: path.join(f.root, 'catalog.json'),
    fetchStars: async () => null,
  });
  assert.equal(catalog.skills.find((s) => s.slug === 'beta').sourceRepo, 'me/mine');
});
