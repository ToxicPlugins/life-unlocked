// Werkt de precache-lijst in sw.js bij. Gebruik: node tools/update-sw.mjs (draait ook in tests als controle met --check)
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const INCLUDE_DIRS = ['css', 'js', 'icons'];
const EXT = new Set(['.js', '.css', '.png', '.svg', '.json', '.webmanifest', '.html']);
function walk(dir, out = []) {
  for (const n of readdirSync(path.join(root, dir)).sort()) {
    const rel = path.posix.join(dir, n);
    const st = statSync(path.join(root, rel));
    if (st.isDirectory()) walk(rel, out);
    else if (EXT.has(path.extname(n))) out.push(rel);
  }
  return out;
}
export function computeAssets() {
  const files = ['./', 'index.html', 'manifest.webmanifest'];
  for (const d of INCLUDE_DIRS) files.push(...walk(d));
  return files.map((f) => (f === './' ? './' : './' + f));
}
export function render(assets) {
  return 'const ASSETS = [\n' + assets.map((a) => `  '${a}',`).join('\n') + '\n];';
}
const swPath = path.join(root, 'sw.js');
export function currentBlock() {
  const src = readFileSync(swPath, 'utf8');
  const m = src.match(/\/\/ <ASSETS>[^\n]*\n([\s\S]*?)\n\/\/ <\/ASSETS>/);
  return { src, block: m ? m[1] : null };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { src } = currentBlock();
  const next = src.replace(/(\/\/ <ASSETS>[^\n]*\n)[\s\S]*?(\n\/\/ <\/ASSETS>)/, `$1${render(computeAssets())}$2`);
  writeFileSync(swPath, next);
  console.log('sw.js bijgewerkt:', computeAssets().length, 'bestanden');
}
