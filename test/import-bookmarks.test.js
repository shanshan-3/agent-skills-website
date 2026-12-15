const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { importBookmarks } = require('../scripts/import-bookmarks');

const HTML = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>Bookmarks</TITLE>
<H1>Bookmarks</H1>
<DL><p>
<DT><H3 ADD_DATE="1700000000">Dev</H3>
<DL><p>
<DT><A HREF="https://developer.mozilla.org/en-US/docs/Web" ADD_DATE="1700000000">MDN Web Docs &amp; Guides</A>
<DT><A HREF="https://open.spotify.com/track/abc" ADD_DATE="1700000000">A Song</A>
<DT><A HREF="http://localhost:3000/app" ADD_DATE="1700000000">Local App</A>
<DT><A HREF="file:///Users/me/secret.html" ADD_DATE="1700000000">Local File</A>
</DL><p>
<DT><A HREF="https://example.com/random-page" ADD_DATE="1700000000">Random Page</A>
<DT><A HREF="https://192.168.1.5/admin" ADD_DATE="1700000000">Router Admin</A>
</DL><p>`;

const JSON_BOOKMARKS = JSON.stringify({
  roots: {
    bookmark_bar: {
      type: 'folder', name: 'Bookmarks bar',
      children: [
        {
          type: 'folder', name: 'Code',
          children: [
            { type: 'url', name: 'React', url: 'https://react.dev/learn' },
            { type: 'url', name: 'Node.js', url: 'https://nodejs.org/docs/latest/api/' },
          ],
        },
        {
          type: 'folder', name: 'Private',
          children: [
            { type: 'url', name: 'Secret Repo', url: 'https://github.com/me/secret' },
          ],
        },
      ],
    },
    other: { type: 'folder', name: 'Other bookmarks', children: [] },
    synced: { type: 'folder', name: 'Mobile bookmarks', children: [] },
  },
});

const fixtureRoots = [];
process.on('exit', () => {
  for (const r of fixtureRoots) fs.rmSync(r, { recursive: true, force: true });
});

function fixtureDir() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bookmarks-fixture-'));
  fixtureRoots.push(root);
  return root;
}

function writeCuration(dir, resources = {}, extra = {}) {
  const p = path.join(dir, 'curation.json');
  fs.writeFileSync(p, JSON.stringify({ skills: {}, packs: [], resources, ...extra }));
  return p;
}

test('imports Netscape HTML: dev accepted, private/non-dev excluded, ambiguous quarantined', () => {
  const dir = fixtureDir();
  const input = path.join(dir, 'bookmarks.html');
  fs.writeFileSync(input, HTML);
  const result = importBookmarks({ inputPath: input, curationPath: writeCuration(dir) });

  assert.deepEqual(result.resources.map((r) => r.title), ['MDN Web Docs & Guides']);
  assert.equal(result.resources[0].domain, 'developer.mozilla.org');
  assert.ok(result.resources[0].topics.length >= 1);
  assert.ok(result.resources[0].id.length > 0);

  const excludedUrls = result.excluded.map((e) => e.url);
  assert.ok(excludedUrls.includes('https://open.spotify.com/track/abc'), 'spotify excluded');
  assert.ok(excludedUrls.includes('http://localhost:3000/app'), 'localhost excluded');
  assert.ok(excludedUrls.includes('file:///Users/me/secret.html'), 'file:// excluded');
  assert.ok(excludedUrls.includes('https://192.168.1.5/admin'), 'LAN IP excluded');
  assert.equal(result.excluded.find((e) => e.url.includes('spotify')).reason, 'non-dev-domain');
  assert.equal(result.excluded.find((e) => e.url.includes('localhost')).reason, 'private-url');

  assert.deepEqual(result.quarantined.map((q) => q.url), ['https://example.com/random-page']);
});

test('imports Chrome Bookmarks JSON, recursing folders and excluding private folders', () => {
  const dir = fixtureDir();
  const input = path.join(dir, 'Bookmarks');
  fs.writeFileSync(input, JSON_BOOKMARKS);
  const result = importBookmarks({
    inputPath: input,
    curationPath: writeCuration(dir, {}, { privateFolders: ['Private'] }),
  });
  assert.deepEqual(result.resources.map((r) => r.title), ['React', 'Node.js']);
  assert.ok(result.resources[0].topics.includes('UI & Design') || result.resources[0].topics.length >= 1);
  assert.ok(result.excluded.some((e) => e.url === 'https://github.com/me/secret' && e.reason === 'private-url'));
});

test('curation overrides: approved rescues quarantined, topics/note/featured applied, approved:false drops', () => {
  const dir = fixtureDir();
  const input = path.join(dir, 'bookmarks.html');
  fs.writeFileSync(input, HTML);
  const curationPath = writeCuration(dir, {
    'https://example.com/random-page': { approved: true, topics: ['UI & Design'], note: 'Keep this', featured: true },
    'https://developer.mozilla.org/en-US/docs/Web': { approved: false },
  });
  const result = importBookmarks({ inputPath: input, curationPath });
  assert.deepEqual(result.resources.map((r) => r.title), ['Random Page']);
  assert.deepEqual(result.resources[0].topics, ['UI & Design']);
  assert.equal(result.resources[0].note, 'Keep this');
  assert.equal(result.resources[0].featured, true);
  assert.equal(result.quarantined.length, 0);
});

test('approved:true never rescues private URLs', () => {
  const dir = fixtureDir();
  const input = path.join(dir, 'bookmarks.html');
  fs.writeFileSync(input, HTML);
  const curationPath = writeCuration(dir, { 'http://localhost:3000/app': { approved: true } });
  const result = importBookmarks({ inputPath: input, curationPath });
  assert.equal(result.resources.length, 1);
  assert.ok(result.excluded.some((e) => e.url === 'http://localhost:3000/app'));
});

test('writes resources and quarantine report files when out paths given', () => {
  const dir = fixtureDir();
  const input = path.join(dir, 'bookmarks.html');
  fs.writeFileSync(input, HTML);
  const outPath = path.join(dir, 'data/resources.json');
  const reviewPath = path.join(dir, 'quarantine.json');
  importBookmarks({ inputPath: input, curationPath: writeCuration(dir), outPath, reviewPath });
  const written = JSON.parse(fs.readFileSync(outPath, 'utf8'));
  assert.equal(written.resources.length, 1);
  const review = JSON.parse(fs.readFileSync(reviewPath, 'utf8'));
  assert.equal(review.quarantined.length, 1);
  assert.equal(review.excluded.length, 4);
});

test('throws on unrecognized input', () => {
  const dir = fixtureDir();
  const input = path.join(dir, 'junk.txt');
  fs.writeFileSync(input, 'hello world');
  assert.throws(() => importBookmarks({ inputPath: input, curationPath: writeCuration(dir) }));
});
