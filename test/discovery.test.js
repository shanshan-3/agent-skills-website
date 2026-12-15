const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const { generateDiscovery } = require('../scripts/generate-discovery');

const SCHEMA = 'https://schemas.agentskills.io/discovery/0.2.0/schema.json';

const fixtureRoots = [];
process.on('exit', () => {
  for (const r of fixtureRoots) fs.rmSync(r, { recursive: true, force: true });
});

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'discovery-fixture-'));
  fixtureRoots.push(root);
  const skill = (over = {}) => {
    const raw = over.raw ?? '---\nname: alpha\ndescription: Alpha desc\n---\n# Alpha\n';
    return {
      slug: 'alpha', name: 'alpha', description: 'Alpha desc', sourceRepo: null,
      raw,
      body: '# Alpha\n', topics: ['Engineering'], featured: false, hasScripts: true,
      files: ['SKILL.md', 'references/guide.md', 'scripts/run.js'],
      ...over,
      fileContents: { 'SKILL.md': raw, ...(over.fileContents || {}) },
    };
  };
  const catalog = {
    generatedAt: '2026-01-01T00:00:00Z',
    topics: [{ slug: 'engineering', title: 'Engineering', count: 3 }],
    skills: [
      skill({
        files: ['SKILL.md', 'references/guide.md', 'scripts/run.js', 'assets/img.png'],
        fileContents: {
          'references/guide.md': '# Guide\n',
          'scripts/run.js': 'console.log(1)\n',
        },
      }),
      skill({ slug: 'beta', name: 'beta', description: 'Beta desc', sourceRepo: 'o/r', raw: '---\nname: beta\ndescription: Beta desc\n---\n# Beta\n', files: ['SKILL.md'], fileContents: {} }),
      skill({ slug: 'gamma', name: 'gamma', description: 'g'.repeat(2000), sourceRepo: null, files: ['SKILL.md'], fileContents: {} }),
    ],
  };
  const curation = {
    skills: {},
    resources: {},
    packs: [{ slug: 'pkg', title: 'Pkg Pack', description: 'A pack.', topics: ['Engineering'], skills: ['alpha', 'beta'] }],
  };
  const catalogPath = path.join(root, 'catalog.json');
  const curationPath = path.join(root, 'curation.json');
  const outDir = path.join(root, 'public');
  fs.writeFileSync(catalogPath, JSON.stringify(catalog));
  fs.writeFileSync(curationPath, JSON.stringify(curation));
  const pngPath = path.join(root, 'skill-files', 'alpha', 'assets', 'img.png');
  fs.mkdirSync(path.dirname(pngPath), { recursive: true });
  fs.writeFileSync(pngPath, Buffer.from([0x89, 0x50, 0x00, 0xff]));
  return { root, catalogPath, curationPath, outDir };
}

function tarNames(bytes) {
  const buf = zlib.gunzipSync(bytes);
  const names = [];
  for (let off = 0; off + 512 <= buf.length;) {
    const header = buf.subarray(off, off + 512);
    if (header.every((b) => b === 0)) break;
    const name = header.subarray(0, 100).toString('utf8').split('\0')[0];
    const prefix = header.subarray(345, 500).toString('utf8').split('\0')[0];
    const size = parseInt(header.subarray(124, 136).toString('utf8').trim() || '0', 8);
    names.push(prefix ? `${prefix}/${name}` : name);
    off += 512 + Math.ceil(size / 512) * 512;
  }
  return { names, text: buf.toString('utf8'), buf };
}

function rewriteJson(file, mutate) {
  const value = JSON.parse(fs.readFileSync(file, 'utf8'));
  mutate(value);
  fs.writeFileSync(file, JSON.stringify(value));
}

test('root well-known index contains only Local Skills in v0.2.0 shape with valid digests', () => {
  const f = fixture();
  generateDiscovery({ catalogPath: f.catalogPath, curationPath: f.curationPath, outDir: f.outDir });
  const index = JSON.parse(fs.readFileSync(path.join(f.outDir, '.well-known/agent-skills/index.json'), 'utf8'));
  assert.equal(index.$schema, SCHEMA);
  assert.deepEqual(index.skills.map((s) => s.name).sort(), ['alpha', 'gamma']);
  for (const entry of index.skills) {
    assert.equal(entry.type, 'archive');
    assert.ok(entry.description.length <= 1024);
    assert.match(entry.digest, /^sha256:[a-f0-9]{64}$/);
    const artifact = fs.readFileSync(path.join(f.outDir, '.well-known/agent-skills', entry.url));
    assert.equal(`sha256:${crypto.createHash('sha256').update(artifact).digest('hex')}`, entry.digest);
  }
});

test('per-skill scoped indexes exist for Local Skills only, with valid artifacts', () => {
  const f = fixture();
  generateDiscovery({ catalogPath: f.catalogPath, curationPath: f.curationPath, outDir: f.outDir });
  for (const slug of ['alpha', 'gamma']) {
    const scopeDir = path.join(f.outDir, 's', slug, '.well-known/agent-skills');
    const index = JSON.parse(fs.readFileSync(path.join(scopeDir, 'index.json'), 'utf8'));
    assert.equal(index.$schema, SCHEMA);
    assert.deepEqual(index.skills.map((s) => s.name), [slug]);
    const entry = index.skills[0];
    const artifact = fs.readFileSync(path.join(scopeDir, entry.url));
    assert.equal(`sha256:${crypto.createHash('sha256').update(artifact).digest('hex')}`, entry.digest);
  }
  assert.equal(fs.existsSync(path.join(f.outDir, 's/beta')), false, 'GitHub-backed skills get no per-skill scope');
});

test('archive artifacts contain SKILL.md and bundled text files', () => {
  const f = fixture();
  generateDiscovery({ catalogPath: f.catalogPath, curationPath: f.curationPath, outDir: f.outDir });
  const artifact = fs.readFileSync(path.join(f.outDir, '.well-known/agent-skills/artifacts/alpha.tar.gz'));
  const { names, text, buf } = tarNames(artifact);
  assert.ok(names.includes('SKILL.md'));
  assert.ok(names.includes('references/guide.md'));
  assert.ok(names.includes('scripts/run.js'));
  assert.ok(names.includes('assets/img.png'), 'binary files are archived too');
  assert.ok(buf.includes(Buffer.from([0x89, 0x50, 0x00, 0xff])), 'binary bytes intact in archive');
  assert.ok(text.includes('# Alpha'));
  assert.ok(text.includes('# Guide'));
});

test('pack well-known index contains exactly the pack members in order', () => {
  const f = fixture();
  generateDiscovery({ catalogPath: f.catalogPath, curationPath: f.curationPath, outDir: f.outDir });
  const index = JSON.parse(fs.readFileSync(path.join(f.outDir, 'p/pkg/.well-known/agent-skills/index.json'), 'utf8'));
  assert.equal(index.$schema, SCHEMA);
  assert.deepEqual(index.skills.map((s) => s.name), ['alpha', 'beta']);
});

test('emits resources.json and llms.txt Resources section without polluting skills.json', () => {
  const f = fixture();
  const resources = [
    { id: 'developer-mdn', title: 'MDN', url: 'https://developer.mozilla.org/', domain: 'developer.mozilla.org', topics: ['Web & Performance'], note: '', featured: false },
  ];
  generateDiscovery({ catalogPath: f.catalogPath, curationPath: f.curationPath, outDir: f.outDir, resources });
  const resourcesJson = JSON.parse(fs.readFileSync(path.join(f.outDir, 'resources.json'), 'utf8'));
  assert.equal(resourcesJson.resources.length, 1);
  assert.equal(resourcesJson.resources[0].title, 'MDN');
  const skillsJson = JSON.parse(fs.readFileSync(path.join(f.outDir, 'skills.json'), 'utf8'));
  assert.equal(skillsJson.resources, undefined);
  const llms = fs.readFileSync(path.join(f.outDir, 'llms.txt'), 'utf8');
  assert.ok(llms.includes('## Resources'));
  assert.ok(llms.includes('https://developer.mozilla.org/'));
  const rootIndex = JSON.parse(fs.readFileSync(path.join(f.outDir, '.well-known/agent-skills/index.json'), 'utf8'));
  assert.ok(!rootIndex.skills.some((s) => s.name === 'MDN'), 'well-known stays pure');
});

test('generation fails with a named error when SKILL.md is missing from stored contents', () => {
  const f = fixture();
  rewriteJson(f.catalogPath, (catalog) => { delete catalog.skills[0].fileContents['SKILL.md']; });
  assert.throws(
    () => generateDiscovery({ catalogPath: f.catalogPath, curationPath: f.curationPath, outDir: f.outDir }),
    (err) => err.name === 'MissingSkillMdError' && /alpha/.test(err.message) && /SKILL\.md/.test(err.message),
    'raw fallback and empty substitution are not acceptable',
  );
});

test('generation fails with a named error when stored SKILL.md is empty', () => {
  const f = fixture();
  rewriteJson(f.catalogPath, (catalog) => { catalog.skills[0].fileContents['SKILL.md'] = ''; });
  assert.throws(
    () => generateDiscovery({ catalogPath: f.catalogPath, curationPath: f.curationPath, outDir: f.outDir }),
    (err) => err.name === 'MissingSkillMdError',
  );
});

test('generation fails with a named error when a listed binary is absent from the files directory', () => {
  const f = fixture();
  rewriteJson(f.catalogPath, (catalog) => { catalog.skills[0].files.push('assets/missing.png'); });
  assert.throws(
    () => generateDiscovery({ catalogPath: f.catalogPath, curationPath: f.curationPath, outDir: f.outDir }),
    (err) => err.name === 'MissingBinaryFileError' && /alpha/.test(err.message) && /assets\/missing\.png/.test(err.message),
  );
});

test('archive sources SKILL.md from stored contents, not raw', () => {
  const f = fixture();
  rewriteJson(f.catalogPath, (catalog) => {
    catalog.skills[0].fileContents['SKILL.md'] = '# Stored Alpha\n';
    catalog.skills[0].raw = '# Raw Alpha\n';
  });
  generateDiscovery({ catalogPath: f.catalogPath, curationPath: f.curationPath, outDir: f.outDir });
  const artifact = fs.readFileSync(path.join(f.outDir, '.well-known/agent-skills/artifacts/alpha.tar.gz'));
  const { text } = tarNames(artifact);
  assert.ok(text.includes('# Stored Alpha'), 'stored SKILL.md is archived');
  assert.ok(!text.includes('# Raw Alpha'), 'raw is not substituted');
});

test('regeneration prunes stale Pack and Local Skill scopes', () => {
  const f = fixture();
  generateDiscovery({ catalogPath: f.catalogPath, curationPath: f.curationPath, outDir: f.outDir });
  assert.ok(fs.existsSync(path.join(f.outDir, 'p/pkg/.well-known/agent-skills/index.json')));
  assert.ok(fs.existsSync(path.join(f.outDir, 's/gamma/.well-known/agent-skills/index.json')));
  rewriteJson(f.catalogPath, (catalog) => { catalog.skills = catalog.skills.filter((s) => s.slug !== 'gamma'); });
  rewriteJson(f.curationPath, (curation) => { curation.packs = []; });
  generateDiscovery({ catalogPath: f.catalogPath, curationPath: f.curationPath, outDir: f.outDir });
  assert.equal(fs.existsSync(path.join(f.outDir, 'p/pkg')), false, 'removed Pack scope is pruned');
  assert.equal(fs.existsSync(path.join(f.outDir, 's/gamma')), false, 'removed Local Skill scope is pruned');
  assert.equal(fs.existsSync(path.join(f.outDir, '.well-known/agent-skills/artifacts/gamma.tar.gz')), false, 'removed Local Skill artifact is pruned');
  assert.ok(fs.existsSync(path.join(f.outDir, 's/alpha/.well-known/agent-skills/index.json')), 'current scopes remain');
  const rootIndex = JSON.parse(fs.readFileSync(path.join(f.outDir, '.well-known/agent-skills/index.json'), 'utf8'));
  assert.deepEqual(rootIndex.skills.map((s) => s.name), ['alpha']);
});

test('archive includes a SKILL.md stored as binary bytes on disk', () => {
  const f = fixture();
  rewriteJson(f.catalogPath, (catalog) => { delete catalog.skills[0].fileContents['SKILL.md']; });
  const bomBytes = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('# Bom Alpha\n', 'utf8')]);
  const diskPath = path.join(f.root, 'skill-files', 'alpha', 'SKILL.md');
  fs.mkdirSync(path.dirname(diskPath), { recursive: true });
  fs.writeFileSync(diskPath, bomBytes);
  generateDiscovery({ catalogPath: f.catalogPath, curationPath: f.curationPath, outDir: f.outDir });
  const artifact = fs.readFileSync(path.join(f.outDir, '.well-known/agent-skills/artifacts/alpha.tar.gz'));
  const { names, buf } = tarNames(artifact);
  assert.ok(names.includes('SKILL.md'));
  assert.ok(buf.includes(bomBytes), 'disk-stored SKILL.md bytes are archived byte-for-byte, not emptied');
});

test('failed regeneration leaves the previous generated tree intact', () => {
  const f = fixture();
  generateDiscovery({ catalogPath: f.catalogPath, curationPath: f.curationPath, outDir: f.outDir });
  rewriteJson(f.catalogPath, (catalog) => { delete catalog.skills[0].fileContents['SKILL.md']; });
  assert.throws(() => generateDiscovery({ catalogPath: f.catalogPath, curationPath: f.curationPath, outDir: f.outDir }));
  assert.ok(fs.existsSync(path.join(f.outDir, '.well-known/agent-skills/index.json')), 'previous root index survives');
  assert.ok(fs.existsSync(path.join(f.outDir, 's/alpha/.well-known/agent-skills/index.json')), 'previous per-skill scope survives');
  assert.ok(fs.existsSync(path.join(f.outDir, 'p/pkg/.well-known/agent-skills/index.json')), 'previous Pack scope survives');
});

test('skills.json excludes resources and llms.txt summarizes skills and packs', () => {
  const f = fixture();
  generateDiscovery({ catalogPath: f.catalogPath, curationPath: f.curationPath, outDir: f.outDir });
  const skillsJson = JSON.parse(fs.readFileSync(path.join(f.outDir, 'skills.json'), 'utf8'));
  assert.equal(skillsJson.skills.length, 3);
  assert.deepEqual(skillsJson.packs.map((p) => p.slug), ['pkg']);
  assert.equal(skillsJson.resources, undefined);
  const llms = fs.readFileSync(path.join(f.outDir, 'llms.txt'), 'utf8');
  assert.ok(llms.includes('Pkg Pack'));
  assert.ok(llms.includes('alpha'));
  assert.ok(llms.includes('/p/pkg'));
});
