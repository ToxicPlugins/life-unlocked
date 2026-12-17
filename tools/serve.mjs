// Eenvoudige statische server. Optioneel onder een subpad om GitHub Pages te simuleren:
//   node tools/serve.mjs 8080 /life-unlocked/
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.argv[2] || 8080);
const normalize = (b) => (b.endsWith('/') ? b : b + '/');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };
export function createServer(basePath = '/') {
  const base = normalize(basePath);
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x');
    if (!url.pathname.startsWith(base)) { res.writeHead(404); return res.end('niet gevonden (buiten subpad)'); }
    let rel = decodeURIComponent(url.pathname.slice(base.length)) || 'index.html';
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.join(root, rel);
    if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
    try {
      const st = await stat(file);
      if (!st.isFile()) throw new Error('geen bestand');
      res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
      res.end(await readFile(file));
    } catch {
      res.writeHead(404); res.end('niet gevonden');
    }
  });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const b = normalize(process.argv[3] || '/');
  createServer(b).listen(port, () => console.log(`http://localhost:${port}${b}`));
}
