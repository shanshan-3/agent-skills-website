const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const YAML = require('yaml');

const REPO_RE = /^[\w.-]+\/[\w.-]+$/;

const TOPIC_RULES = [
  { title: 'UI & Design', slugRe: /design|ui-|frontend|html-|motion|animation|animate|prototype|wireframe|impeccable|emil|taste|logo|break-ui|antislop-ui|antislop-layoutmobile/, descRe: /\b(ui|ux|design|frontend|animation|motion|typography|css|tailwind|visual|wireframe|icons?|components?)\b/i },
  { title: 'Mobile & Expo', slugRe: /expo|mobile|react-native|navigation|appllama/, descRe: /\b(expo|react native|mobile app|ios|android)\b/i },
  { title: 'Writing & Copy', slugRe: /writing|copywrit|humanizer|caveman|readme|teach/, descRe: /\b(writing|copywriting|prose|humanize|readme)\b/i },
  { title: 'Security & Audits', slugRe: /secur|owasp|audit|supabase/, descRe: /\b(security|owasp|audit|vulnerab|supabase)\b/i },
  { title: 'Web & Performance', slugRe: /performance|web-vitals|seo|webapp-testing|website-audit/, descRe: /\b(performance|lighthouse|core web vitals|seo|page speed|web vitals)\b/i },
  { title: 'Engineering Workflow', slugRe: /tdd|implement|spec|ticket|code-review|codebase|architecture|domain|bug|scaffold|pre-commit|typescript|grill|triage|retro|handoff|wayfinder|wizard|prototype|skill-creator|find-skills|setup|loop-me|migrate/, descRe: /\b(testing|debugging|code review|codebase|architecture|workflow|refactor|specification)\b/i },
];

function slugifyTopic(title) {
  return String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function classifyTopics({ slug, name, description }) {
  const slugText = `${slug} ${name}`.toLowerCase();
  const descText = description || '';
  const topics = TOPIC_RULES
    .filter((r) => r.slugRe.test(slugText) || r.descRe.test(descText))
    .map((r) => r.title);
  return topics.length ? topics : ['Engineering Workflow'];
}

function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/);
  if (!match) return { data: {}, content: text };
  const raw = match[1];
  let data = {};
  try {
    data = YAML.parse(raw) || {};
  } catch {
    // Lenient fallback: unquoted colons in values break strict YAML.
    for (const line of raw.split(/\r?\n/)) {
      if (!line || /^\s/.test(line) || line.trim().startsWith('#')) continue;
      const i = line.indexOf(':');
      if (i === -1) continue;
      let value = line.slice(i + 1).trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      data[line.slice(0, i).trim()] = value;
    }
  }
  return { data, content: text.slice(match[0].length) };
}

function listFiles(dir, base = dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name.startsWith('.env')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) listFiles(full, base, out);
    else if (entry.isFile()) out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out.sort();
}

function decodeTextBytes(bytes) {
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return Buffer.from(text, 'utf8').equals(bytes) ? text : null;
  } catch {
    return null;
  }
}

function cleanRepo(value) {
  if (!value || typeof value !== 'string') return null;
  const repo = value.replace(/\.git$/, '').replace(/^https?:\/\/github\.com\//, '');
  return REPO_RE.test(repo) ? repo : null;
}

async function defaultFetchStars(repo) {
  const res = await fetch(`https://api.github.com/repos/${repo}`, {
    headers: { 'user-agent': 'agent-skills-website sync' },
  });
  if (!res.ok) throw new Error(`GitHub ${res.status} for ${repo}`);
  const body = await res.json();
  return typeof body.stargazers_count === 'number' ? body.stargazers_count : null;
}

async function syncSkills({
  skillsRoot,
  lockfilePath,
  curationPath,
  outPath,
  skillFilesDir,
  fetchStars = defaultFetchStars,
  cachedStars = {},
}) {
  const lock = lockfilePath && fs.existsSync(lockfilePath)
    ? JSON.parse(fs.readFileSync(lockfilePath, 'utf8'))
    : { skills: {} };
  const curation = curationPath && fs.existsSync(curationPath)
    ? JSON.parse(fs.readFileSync(curationPath, 'utf8'))
    : { skills: {} };
  const overrides = curation.skills || {};
  // Always derived when not configured, so binaries are never discarded.
  // No-outPath mode anchors beside skillsRoot; generation callers pass skillFilesDir explicitly there.
  const filesRoot = skillFilesDir
    || (outPath ? path.join(path.dirname(outPath), 'skill-files') : path.join(path.dirname(skillsRoot), 'skill-files'));

  const dirs = fs.readdirSync(skillsRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  const starCache = new Map();
  const skills = [];
  for (const slug of dirs) {
    const dir = path.join(skillsRoot, slug);
    const skillMd = path.join(dir, 'SKILL.md');
    const raw = fs.existsSync(skillMd) ? fs.readFileSync(skillMd, 'utf8') : '';
    const { data, content: body } = parseFrontmatter(raw);
    const locked = (lock.skills || {})[slug] || {};
    const override = overrides[slug] || {};
    const sourceRepo = cleanRepo(override.sourceRepo) || cleanRepo(locked.source);

    let stars = null;
    if (sourceRepo) {
      if (!starCache.has(sourceRepo)) {
        try {
          starCache.set(sourceRepo, (await fetchStars(sourceRepo)) ?? cachedStars[sourceRepo] ?? null);
        } catch {
          starCache.set(sourceRepo, cachedStars[sourceRepo] ?? null);
        }
      }
      stars = starCache.get(sourceRepo);
    }

    const files = listFiles(dir);
    const fileContents = {};
    const binaries = [];
    for (const rel of files) {
      const bytes = fs.readFileSync(path.join(dir, ...rel.split('/')));
      const text = decodeTextBytes(bytes);
      if (text !== null) fileContents[rel] = text;
      else binaries.push([rel, bytes]);
    }
    const slugDir = path.join(filesRoot, slug);
    fs.rmSync(slugDir, { recursive: true, force: true });
    for (const [rel, bytes] of binaries) {
      const dest = path.join(slugDir, ...rel.split('/'));
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, bytes);
    }
    skills.push({
      slug,
      name: data.name || slug,
      description: data.description || '',
      frontmatter: JSON.parse(JSON.stringify(data)),
      body,
      fileContents,
      sourceRepo,
      stars,
      installedAt: locked.installedAt || null,
      updatedAt: locked.updatedAt || null,
      featured: Boolean(override.featured),
      note: override.note || '',
      topics: Array.isArray(override.topics) && override.topics.length
        ? override.topics.filter((t) => typeof t === 'string' && t.trim())
        : classifyTopics({ slug, name: data.name || slug, description: data.description || '' }),
      hasScripts: files.some((f) => f.startsWith('scripts/')),
      files,
    });
  }

  if (fs.existsSync(filesRoot)) {
    for (const entry of fs.readdirSync(filesRoot)) {
      if (!dirs.includes(entry)) fs.rmSync(path.join(filesRoot, entry), { recursive: true, force: true });
    }
  }

  skills.sort((a, b) =>
    Number(b.featured) - Number(a.featured) ||
    (b.stars ?? -1) - (a.stars ?? -1) ||
    String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')) ||
    a.slug.localeCompare(b.slug));

  const topicMap = new Map();
  for (const skill of skills) {
    for (const title of skill.topics) {
      const slug = slugifyTopic(title);
      const entry = topicMap.get(slug) || { slug, title, count: 0 };
      entry.count += 1;
      topicMap.set(slug, entry);
    }
  }
  const canonicalOrder = TOPIC_RULES.map((r) => slugifyTopic(r.title));
  const topics = [...topicMap.values()].sort((a, b) => {
    const ia = canonicalOrder.indexOf(a.slug);
    const ib = canonicalOrder.indexOf(b.slug);
    if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    return a.title.localeCompare(b.title);
  });

  const catalog = { generatedAt: new Date().toISOString(), skills, topics };
  if (outPath) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(catalog, null, 2) + '\n');
  }
  return catalog;
}

async function main() {
  const root = path.join(__dirname, '..');
  const agentsDir = path.join(os.homedir(), '.agents');
  const outPath = path.join(root, 'data', 'catalog.json');
  let cachedStars = {};
  if (fs.existsSync(outPath)) {
    for (const s of JSON.parse(fs.readFileSync(outPath, 'utf8')).skills || []) {
      if (s.sourceRepo && s.stars != null) cachedStars[s.sourceRepo] = s.stars;
    }
  }
  const catalog = await syncSkills({
    skillsRoot: process.env.SKILLS_ROOT || path.join(agentsDir, 'skills'),
    lockfilePath: path.join(agentsDir, '.skill-lock.json'),
    curationPath: path.join(root, 'curation.json'),
    outPath,
    cachedStars,
  });
  console.log(`synced ${catalog.skills.length} skills -> ${path.relative(root, outPath)}`);
}

if (require.main === module) {
  main().catch((err) => { console.error(err); process.exit(1); });
}

module.exports = { syncSkills, parseFrontmatter, classifyTopics, slugifyTopic };
