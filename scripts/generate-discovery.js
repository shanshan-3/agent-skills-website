const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const zlib = require('node:zlib');

const DISCOVERY_SCHEMA_V2 = 'https://schemas.agentskills.io/discovery/0.2.0/schema.json';
const NAME_RE = /^(?!.*--)[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;

function tarHeader(name, mode, size) {
  const header = Buffer.alloc(512);
  let fileName = name;
  let prefix = '';
  if (Buffer.byteLength(name) > 100) {
    const cut = name.lastIndexOf('/', 100);
    if (cut > 0) {
      prefix = name.slice(0, cut);
      fileName = name.slice(cut + 1);
    }
  }
  header.write(fileName, 0, 100);
  header.write(mode.toString(8).padStart(7, '0') + '\0', 100, 8);
  header.write('0000000\0', 108, 8);
  header.write('0000000\0', 116, 8);
  header.write(size.toString(8).padStart(11, '0') + '\0', 124, 12);
  header.write('00000000000\0', 136, 12);
  header.write('        ', 148, 8);
  header.write('0', 156);
  header.write('ustar\0', 257, 6);
  header.write('00', 263, 2);
  header.write(prefix, 345, 155);
  let sum = 0;
  for (const byte of header) sum += byte;
  header.write(sum.toString(8).padStart(6, '0') + '\0 ', 148, 8);
  return header;
}

class MissingSkillMdError extends Error {
  constructor(slug) {
    super(`Missing SKILL.md in stored contents for skill "${slug}"`);
    this.name = 'MissingSkillMdError';
    this.code = 'MISSING_SKILL_MD';
  }
}

class MissingBinaryFileError extends Error {
  constructor(slug, rel, file) {
    super(`Missing binary file "${rel}" for skill "${slug}" at ${file}`);
    this.name = 'MissingBinaryFileError';
    this.code = 'MISSING_BINARY_FILE';
  }
}

function buildSkillArchive(skill, skillFilesDir) {
  const byPath = new Map();
  for (const [rel, content] of Object.entries(skill.fileContents || {})) {
    byPath.set(rel, Buffer.from(content, 'utf8'));
  }
  for (const rel of skill.files || []) {
    if (byPath.has(rel)) continue;
    const file = skillFilesDir ? path.join(skillFilesDir, skill.slug, ...rel.split('/')) : null;
    if (!file || !fs.existsSync(file)) {
      if (rel === 'SKILL.md') throw new MissingSkillMdError(skill.slug);
      throw new MissingBinaryFileError(skill.slug, rel, file || `${skill.slug}/${rel}`);
    }
    byPath.set(rel, fs.readFileSync(file));
  }
  const skillMd = byPath.get('SKILL.md');
  if (!skillMd || skillMd.length === 0) throw new MissingSkillMdError(skill.slug);
  const files = [...byPath.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([p, body]) => ({ path: p, body, mode: p.startsWith('scripts/') ? 0o755 : 0o644 }));
  const chunks = [];
  for (const file of files) {
    const body = file.body;
    chunks.push(tarHeader(file.path, file.mode, body.length));
    chunks.push(body);
    const pad = (512 - (body.length % 512)) % 512;
    if (pad) chunks.push(Buffer.alloc(pad));
  }
  chunks.push(Buffer.alloc(1024));
  return zlib.gzipSync(Buffer.concat(chunks), { level: 9, mtime: 0 });
}

function entryName(skill) {
  if (NAME_RE.test(skill.name || '')) return skill.name;
  return skill.slug;
}

function prepareIndex(skills, skillFilesDir) {
  const entries = [];
  const artifacts = [];
  for (const skill of skills) {
    const name = entryName(skill);
    if (!NAME_RE.test(name)) continue;
    const artifact = buildSkillArchive(skill, skillFilesDir);
    const file = `${name}.tar.gz`;
    artifacts.push({ file, artifact });
    entries.push({
      name,
      type: 'archive',
      description: String(skill.description || skill.name).slice(0, 1024),
      url: `artifacts/${file}`,
      digest: `sha256:${crypto.createHash('sha256').update(artifact).digest('hex')}`,
    });
  }
  return { index: { $schema: DISCOVERY_SCHEMA_V2, skills: entries }, artifacts };
}

function writeIndex(scopeDir, prepared) {
  const artifactsDir = path.join(scopeDir, 'artifacts');
  fs.mkdirSync(artifactsDir, { recursive: true });
  for (const { file, artifact } of prepared.artifacts) {
    fs.writeFileSync(path.join(artifactsDir, file), artifact);
  }
  fs.writeFileSync(path.join(scopeDir, 'index.json'), JSON.stringify(prepared.index, null, 2) + '\n');
  return prepared.index;
}

function generateDiscovery({ catalogPath, curationPath, outDir, resources = [], skillFilesDir }) {
  const filesDir = skillFilesDir || path.join(path.dirname(catalogPath), 'skill-files');
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  const curation = JSON.parse(fs.readFileSync(curationPath, 'utf8'));
  const skills = catalog.skills || [];
  const bySlug = new Map(skills.map((s) => [s.slug, s]));
  const packs = (curation.packs || [])
    .map((p) => ({ ...p, skills: (p.skills || []).map((slug) => bySlug.get(slug)).filter(Boolean) }))
    .filter((p) => p.slug && p.skills.length);

  const localSkills = skills.filter((s) => !s.sourceRepo);
  // Prepare every archive before touching the tree, so a failed
  // regeneration leaves the previous tree intact.
  const rootPrepared = prepareIndex(localSkills, filesDir);
  const skillPrepared = localSkills.map((skill) => [skill, prepareIndex([skill], filesDir)]);
  const packPrepared = packs.map((pack) => [pack, prepareIndex(pack.skills, filesDir)]);
  // Only these trees are regenerated here; wiping them prunes stale scopes.
  for (const tree of ['.well-known', 's', 'p']) {
    fs.rmSync(path.join(outDir, tree), { recursive: true, force: true });
  }
  const rootIndex = writeIndex(path.join(outDir, '.well-known/agent-skills'), rootPrepared);
  for (const [skill, prepared] of skillPrepared) {
    writeIndex(path.join(outDir, 's', skill.slug, '.well-known/agent-skills'), prepared);
  }
  for (const [pack, prepared] of packPrepared) {
    writeIndex(path.join(outDir, 'p', pack.slug, '.well-known/agent-skills'), prepared);
  }

  const skillsJson = {
    skills: skills.map((s) => ({
      slug: s.slug,
      name: s.name,
      description: s.description,
      sourceRepo: s.sourceRepo,
      stars: s.stars,
      featured: s.featured,
      topics: s.topics,
      hasScripts: s.hasScripts,
      url: `/skills/skills/${s.slug}`,
    })),
    packs: packs.map((p) => ({
      slug: p.slug,
      title: p.title,
      description: p.description,
      topics: p.topics || [],
      skills: p.skills.map((s) => s.slug),
      url: `/skills/p/${p.slug}`,
    })),
  };
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'skills.json'), JSON.stringify(skillsJson, null, 2) + '\n');
  fs.writeFileSync(path.join(outDir, 'resources.json'), JSON.stringify({ resources }, null, 2) + '\n');

  const short = (text, n = 200) => String(text || '').replace(/\s+/g, ' ').slice(0, n);
  const lines = [
    '# shanshan-3 — Agent Skills',
    '',
    '> Curated Agent Skills showcase. Browse at /skills/ and install with `npx skills add`.',
    '',
    '## Skills',
    '',
    ...skills.map((s) => `- ${s.name} (${s.slug}): ${short(s.description)} [${s.sourceRepo || 'Local Skill'}] /skills/skills/${s.slug}`),
    '',
    '## Packs',
    '',
    ...packs.map((p) => `- ${p.title} (/skills/p/${p.slug}): ${short(p.description)} Includes: ${p.skills.map((s) => s.slug).join(', ')}`),
    '',
    '## Resources',
    '',
    ...(resources.length
      ? resources.map((r) => `- ${r.title} (${r.domain}): ${r.url}${r.note ? ` — ${short(r.note, 120)}` : ''}`)
      : ['_No resources imported yet._']),
    '',
  ];
  fs.writeFileSync(path.join(outDir, 'llms.txt'), lines.join('\n'));

  return { rootIndex, packs: packs.map((p) => p.slug), skillCount: skills.length };
}

async function main() {
  const root = path.join(__dirname, '..');
  const resourcesPath = path.join(root, 'data', 'resources.json');
  const resources = fs.existsSync(resourcesPath)
    ? JSON.parse(fs.readFileSync(resourcesPath, 'utf8')).resources || []
    : [];
  const summary = generateDiscovery({
    catalogPath: path.join(root, 'data', 'catalog.json'),
    curationPath: path.join(root, 'curation.json'),
    // under public/skills so files export to out/skills/…, matching the /skills basePath
    outDir: path.join(root, 'public', 'skills'),
    resources,
  });
  console.log(
    `discovery: ${summary.skillCount} skills, ${summary.rootIndex.skills.length} local index entries, packs: ${summary.packs.join(', ') || '(none)'}`,
  );
}

if (require.main === module) {
  main().catch((err) => { console.error(err); process.exit(1); });
}

module.exports = { generateDiscovery, buildSkillArchive, MissingSkillMdError, MissingBinaryFileError };
