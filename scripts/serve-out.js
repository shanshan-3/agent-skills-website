const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', 'out');
const port = Number(process.env.PORT || 4173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

const DISCOVERY_RE = /^\/(?:\.well-known\/|s\/[^/]+\/\.well-known\/|p\/[^/]+\/\.well-known\/|skills\.json$|resources\.json$|llms\.txt$)/;

function resolveFile(urlPath) {
  // Discovery files export verbatim under out/skills/ (from public/skills), while
  // Next pages/assets sit at the out/ root under the /skills basePath. Discovery
  // paths resolve full-prefixed only, so a stale root layout cannot mask them;
  // other paths try full first, then basePath-stripped.
  const stripped = urlPath.replace(/^\/skills(?=\/|$)/, '') || '/';
  const candidates = DISCOVERY_RE.test(stripped) ? [urlPath] : [...new Set([urlPath, stripped])];
  for (const candidate of candidates) {
    const file = path.join(root, candidate);
    if (!file.startsWith(root)) continue;
    if (fs.existsSync(file) && fs.statSync(file).isFile()) return file;
    if (!path.extname(file) && fs.existsSync(file + '.html')) return file + '.html';
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      const index = path.join(file, 'index.html');
      if (fs.existsSync(index)) return index;
    }
  }
  return null;
}

http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (!path.join(root, urlPath).startsWith(root)) { res.writeHead(403).end(); return; }
  const file = resolveFile(urlPath);
  if (!file) { res.writeHead(404).end('not found'); return; }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(port, () => console.log(`serving out/ on http://127.0.0.1:${port}`));
