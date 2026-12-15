const fs = require('node:fs');
const path = require('node:path');
const { classifyTopics } = require('./sync-skills');

const NON_DEV_DOMAINS = [
  'spotify.com', 'netflix.com', 'hulu.com', 'twitch.tv', 'youtube.com',
  'tiktok.com', 'instagram.com', 'facebook.com', 'twitter.com', 'x.com',
  'reddit.com', 'ebay.com', 'etsy.com', 'walmart.com', 'target.com', 'amazon.com',
];

const DEV_DOMAIN_SUFFIXES = [
  'github.com', 'gitlab.com', 'stackoverflow.com', 'stackexchange.com',
  'developer.mozilla.org', 'npmjs.com', 'nodejs.org', 'react.dev',
  'nextjs.org', 'typescriptlang.org', 'vercel.com', 'w3.org',
  'readthedocs.io', 'docs.rs', 'pkg.go.dev', 'docs.python.org',
  'postgresql.org', 'docker.com', 'kubernetes.io', 'tailwindcss.com',
  'angular.io', 'vuejs.org', 'svelte.dev', 'shadcn.com', 'huggingface.co',
  'excalidraw.com',
];

const DEV_KEYWORDS = /\b(api|docs?|documentation|tutorial|guide|framework|sdk|cli|npm|node|react|typescript|javascript|python|rust|golang|docker|kubernetes|postgres(?:ql)?|sql|linux|github|code|programming|developer|software|tailwind|next\.?js|vue|angular|svelte|css|html|ui|ux|design|icons?|components?|svg|illustrat\w*|whiteboard|learning|course|roadmap|open\s*source|playground|library)\b/i;
const DEV_FOLDER = /^(dev|development|code|coding|programming|engineer|engineering|docs|documentation|work\s*-\s*dev)$/i;

function decodeEntities(text) {
  return String(text || '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function cleanTitle(text) {
  return decodeEntities(String(text || '').replace(/<[^>]*>/g, '')).trim();
}

function parseNetscapeHtml(text) {
  const entries = [];
  const stack = [];
  let pendingFolder = null;
  const tokenRe = /<DL\b[^>]*>|<\/DL\s*>|<H3\b[^>]*>([\s\S]*?)<\/H3\s*>|<A\s[^>]*?HREF\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/A\s*>/gi;
  let m;
  while ((m = tokenRe.exec(text)) !== null) {
    const [whole, h3, hrefDouble, hrefSingle, title] = m;
    if (/^<DL/i.test(whole)) {
      stack.push(pendingFolder || '');
      pendingFolder = null;
    } else if (/^<\/DL/i.test(whole)) {
      stack.pop();
    } else if (h3 !== undefined) {
      pendingFolder = cleanTitle(h3);
    } else {
      entries.push({
        title: cleanTitle(title),
        url: decodeEntities(hrefDouble ?? hrefSingle ?? '').trim(),
        folder: stack.filter(Boolean),
      });
    }
  }
  return entries;
}

function parseChromeJson(text) {
  const data = JSON.parse(text);
  const entries = [];
  function walk(node, folderPath) {
    for (const child of node.children || []) {
      if (child.type === 'folder') walk(child, [...folderPath, child.name || '']);
      else if (child.type === 'url' && child.url) {
        entries.push({ title: child.name || child.url, url: child.url, folder: folderPath.filter(Boolean) });
      }
    }
  }
  for (const rootNode of Object.values(data.roots || {})) walk(rootNode, []);
  return entries;
}

function parseBookmarks(text) {
  const trimmed = text.trim();
  if (/^<!doctype|<dl\b|<a\s/i.test(trimmed.slice(0, 2000))) return parseNetscapeHtml(text);
  if (trimmed.startsWith('{')) return parseChromeJson(text);
  throw new Error('unrecognized bookmarks format (expected Chrome HTML export or Bookmarks JSON)');
}

function isPrivateHost(hostname) {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host === '::1' || host === '0.0.0.0') return true;
  if (host.endsWith('.local') || host.endsWith('.localdomain')) return true;
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    if (a === 10 || a === 127) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
  }
  return false;
}

function hostMatches(host, list) {
  return list.some((d) => host === d || host.endsWith(`.${d}`));
}

function slugify(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
}

function importBookmarks({ inputPath, curationPath, outPath, reviewPath }) {
  const curation = curationPath && fs.existsSync(curationPath)
    ? JSON.parse(fs.readFileSync(curationPath, 'utf8'))
    : {};
  const overrides = curation.resources || {};
  const privateFolders = new Set((curation.privateFolders || []).map((f) => String(f).toLowerCase()));

  const entries = parseBookmarks(fs.readFileSync(inputPath, 'utf8'));
  const resources = [];
  const quarantined = [];
  const excluded = [];
  const seen = new Set();

  for (const entry of entries) {
    const url = entry.url;
    if (!url || seen.has(url)) continue;
    seen.add(url);
    const override = overrides[url] || {};
    const folder = entry.folder || [];

    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      excluded.push({ title: entry.title, url, folder, reason: 'invalid-url' });
      continue;
    }
    const host = parsed.hostname.toLowerCase();
    const inPrivateFolder = folder.some((segment) => privateFolders.has(segment.toLowerCase()));
    if (!['http:', 'https:'].includes(parsed.protocol) || isPrivateHost(host) || inPrivateFolder) {
      excluded.push({ title: entry.title, url, folder, reason: 'private-url' });
      continue;
    }
    if (hostMatches(host, NON_DEV_DOMAINS) && override.approved !== true) {
      excluded.push({ title: entry.title, url, folder, reason: 'non-dev-domain' });
      continue;
    }
    if (override.approved === false) {
      excluded.push({ title: entry.title, url, folder, reason: 'not-approved' });
      continue;
    }

    const isDev =
      hostMatches(host, DEV_DOMAIN_SUFFIXES) ||
      DEV_KEYWORDS.test(`${entry.title} ${folder.join(' ')} ${parsed.pathname}`) ||
      folder.some((segment) => DEV_FOLDER.test(segment));
    if (!isDev && override.approved !== true) {
      quarantined.push({ title: entry.title, url, folder, reason: 'ambiguous' });
      continue;
    }

    const domainSlug = host.replace(/[^a-z0-9]+/g, '-');
    resources.push({
      id: slugify(`${host} ${entry.title}`),
      title: entry.title,
      url,
      domain: host,
      topics: (override.topics && override.topics.length)
        ? override.topics
        : classifyTopics({ slug: domainSlug, name: entry.title, description: `${folder.join(' ')} ${entry.title}` }),
      note: override.note || '',
      featured: Boolean(override.featured),
      folder,
    });
  }

  const result = { resources, quarantined, excluded };
  if (outPath) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify({ generatedAt: new Date().toISOString(), resources }, null, 2) + '\n');
  }
  if (reviewPath) {
    fs.mkdirSync(path.dirname(reviewPath), { recursive: true });
    fs.writeFileSync(reviewPath, JSON.stringify({ generatedAt: new Date().toISOString(), quarantined, excluded }, null, 2) + '\n');
  }
  return result;
}

async function main() {
  const args = process.argv.slice(2);
  const input = args.find((a) => !a.startsWith('--'));
  if (!input) {
    console.error('usage: import-bookmarks <chrome-bookmarks.html|Bookmarks> [--out=] [--review=] [--curation=]');
    process.exit(1);
  }
  const flag = (name, fallback) => {
    const hit = args.find((a) => a.startsWith(`--${name}=`));
    return hit ? hit.slice(name.length + 3) : fallback;
  };
  const result = importBookmarks({
    inputPath: path.resolve(input),
    curationPath: path.resolve(flag('curation', 'curation.json')),
    outPath: path.resolve(flag('out', 'data/resources.json')),
    reviewPath: path.resolve(flag('review', 'bookmarks-quarantine.json')),
  });
  console.log(
    `imported ${result.resources.length} resources, quarantined ${result.quarantined.length}, excluded ${result.excluded.length}`,
  );
}

if (require.main === module) {
  main().catch((err) => { console.error(err); process.exit(1); });
}

module.exports = { importBookmarks, parseBookmarks };
