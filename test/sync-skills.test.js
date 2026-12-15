const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { syncSkills, parseFrontmatter, classifyTopics, slugifyTopic } = require('../scripts/sync-skills');

function skillMd(name, description, extra = '') {
  return `---\nname: ${name}\ndescription: ${description}\n${extra}---\n\n# ${name}\nBody.\n`;
}

const fixtureRoots = [];
process.on('exit', () => {
  for (const r of fixtureRoots) fs.rmSync(r, { recursive: true, force: true });
});

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'skills-fixture-'));
  fixtureRoots.push(root);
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
    '.envrc': 'export SECRET=1\n',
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
  assert.ok(!bySlug.alpha.files.some((f) => f.startsWith('.git/') || f.startsWith('.env')));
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

test('sync captures SKILL.md in fileContents, plus frontmatter, body, and text file contents', async () => {
  const { catalog } = await run();
  const alpha = catalog.skills.find((s) => s.slug === 'alpha');
  assert.equal(alpha.frontmatter.license, 'MIT');
  assert.equal(alpha.frontmatter.name, 'alpha');
  assert.ok(alpha.fileContents['SKILL.md'].startsWith('---\nname: alpha'));
  assert.equal(alpha.raw, undefined, 'raw is no longer duplicated in the catalog');
  assert.ok(alpha.body.includes('# alpha'));
  assert.equal(alpha.fileContents['references/guide.md'], '# Guide\n');
  assert.equal(alpha.fileContents['scripts/run.js'], 'console.log(1)\n');
});

test('sync stores binary files on disk under skill-files and oversized text in full', async () => {
  const f = fixture();
  const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0xff]);
  const pngPath = path.join(f.skillsRoot, 'alpha', 'assets', 'img.png');
  fs.mkdirSync(path.dirname(pngPath), { recursive: true });
  fs.writeFileSync(pngPath, pngBytes);
  const bigPath = path.join(f.skillsRoot, 'alpha', 'references', 'big.md');
  fs.writeFileSync(bigPath, 'x'.repeat(300 * 1024));
  const catalog = await syncSkills({
    skillsRoot: f.skillsRoot,
    lockfilePath: f.lockfilePath,
    curationPath: f.curationPath,
    outPath: path.join(f.root, 'catalog.json'),
    skillFilesDir: path.join(f.root, 'data', 'skill-files'),
    fetchStars: async () => null,
  });
  const alpha = catalog.skills.find((s) => s.slug === 'alpha');
  assert.ok(alpha.files.includes('assets/img.png'));
  assert.ok(alpha.files.includes('references/big.md'));
  assert.equal(alpha.fileContents['assets/img.png'], undefined);
  assert.equal(alpha.fileBlobs, undefined, 'binaries no longer live in the catalog');
  const stored = fs.readFileSync(path.join(f.root, 'data/skill-files/alpha/assets/img.png'));
  assert.ok(stored.equals(pngBytes), 'binary round-trips byte-for-byte on disk');
  assert.equal(alpha.fileContents['references/big.md'].length, 300 * 1024);
  assert.equal(Object.keys(alpha.fileContents).length + 1, alpha.files.length, 'every listed file has text contents or a binary on disk');
});

test('sync stores a binary with no NUL in its first 8000 bytes byte-for-byte on disk', async () => {
  const f = fixture();
  const lateBytes = Buffer.concat([Buffer.alloc(9000, 0x61), Buffer.from([0xff, 0xfe, 0x00, 0x80])]);
  const latePath = path.join(f.skillsRoot, 'alpha', 'assets', 'late.bin');
  fs.mkdirSync(path.dirname(latePath), { recursive: true });
  fs.writeFileSync(latePath, lateBytes);
  const unicodePath = path.join(f.skillsRoot, 'alpha', 'references', 'unicode.md');
  fs.writeFileSync(unicodePath, 'héllo 🌍\n');
  const catalog = await syncSkills({
    skillsRoot: f.skillsRoot,
    lockfilePath: f.lockfilePath,
    curationPath: f.curationPath,
    outPath: path.join(f.root, 'data', 'catalog.json'),
    skillFilesDir: path.join(f.root, 'data', 'skill-files'),
    fetchStars: async () => null,
  });
  const alpha = catalog.skills.find((s) => s.slug === 'alpha');
  assert.equal(alpha.fileContents['assets/late.bin'], undefined, 'invalid UTF-8 is not decoded into text contents');
  assert.ok(fs.readFileSync(path.join(f.root, 'data/skill-files/alpha/assets/late.bin')).equals(lateBytes), 'late binary round-trips byte-for-byte');
  assert.equal(alpha.fileContents['references/unicode.md'], 'héllo 🌍\n', 'valid UTF-8 still classifies as text');
});

test('sync stores binaries under the derived skill-files dir when none is configured', async () => {
  const f = fixture();
  const pngBytes = Buffer.from([0x89, 0x50, 0x00, 0xff]);
  const pngPath = path.join(f.skillsRoot, 'alpha', 'assets', 'img.png');
  fs.mkdirSync(path.dirname(pngPath), { recursive: true });
  fs.writeFileSync(pngPath, pngBytes);
  const catalog = await syncSkills({
    skillsRoot: f.skillsRoot,
    lockfilePath: f.lockfilePath,
    curationPath: f.curationPath,
    outPath: path.join(f.root, 'data', 'catalog.json'),
    fetchStars: async () => null,
  });
  const alpha = catalog.skills.find((s) => s.slug === 'alpha');
  assert.equal(alpha.fileContents['assets/img.png'], undefined);
  assert.ok(fs.readFileSync(path.join(f.root, 'data/skill-files/alpha/assets/img.png')).equals(pngBytes), 'derived default from outPath stores the binary');
});

test('sync never discards binaries when neither skill-files dir nor outPath is configured', async () => {
  const f = fixture();
  const pngBytes = Buffer.from([0x89, 0x50, 0x00, 0xff]);
  const pngPath = path.join(f.skillsRoot, 'alpha', 'assets', 'img.png');
  fs.mkdirSync(path.dirname(pngPath), { recursive: true });
  fs.writeFileSync(pngPath, pngBytes);
  const catalog = await syncSkills({
    skillsRoot: f.skillsRoot,
    lockfilePath: f.lockfilePath,
    curationPath: f.curationPath,
    fetchStars: async () => null,
  });
  const alpha = catalog.skills.find((s) => s.slug === 'alpha');
  assert.equal(alpha.fileContents['assets/img.png'], undefined);
  assert.ok(
    fs.readFileSync(path.join(path.dirname(f.skillsRoot), 'skill-files', 'alpha', 'assets', 'img.png')).equals(pngBytes),
    'derived default beside skillsRoot stores the binary',
  );
});

test('classifyTopics classifies mobile and UI skills from slug and description', () => {
  const topics = classifyTopics({ slug: 'animate-expo', name: 'animate-expo', description: 'Build animations in React Native and Expo' });
  assert.ok(topics.includes('Mobile & Expo'));
  assert.ok(topics.includes('UI & Design'));
});

test('classifyTopics classifies security skills and falls back to Engineering Workflow', () => {
  assert.ok(classifyTopics({ slug: 'owasp-security', name: 'owasp-security', description: 'Security review' }).includes('Security & Audits'));
  assert.deepEqual(classifyTopics({ slug: 'beta', name: 'beta', description: 'Beta local skill' }), ['Engineering Workflow']);
});

test('slugifyTopic makes canonical slugs', () => {
  assert.equal(slugifyTopic('UI & Design'), 'ui-design');
  assert.equal(slugifyTopic('Mobile & Expo'), 'mobile-expo');
  assert.equal(slugifyTopic('Security & Audits'), 'security-audits');
});

test('catalog.topics aggregates used topics with slugs and counts, curation titles win', async () => {
  const { catalog } = await run();
  const bySlug = Object.fromEntries(catalog.topics.map((t) => [t.slug, t]));
  assert.equal(bySlug.engineering.title, 'Engineering');
  assert.equal(bySlug.engineering.count, 1, 'gamma curation topic');
  assert.equal(bySlug['engineering-workflow'].count, 2, 'alpha and beta classified fallback');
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
