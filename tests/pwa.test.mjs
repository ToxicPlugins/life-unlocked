import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeAssets, currentBlock, render } from '../tools/update-sw.mjs';
import { VERSION, SAVE_VERSION } from '../js/version.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(path.join(root, f), 'utf8');

test('manifest: geldig, relatief en met alle iconen', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.equal(m.display, 'standalone'); assert.equal(m.lang, 'nl'); assert.equal(m.name, 'Life Unlocked');
  assert.ok(m.start_url.startsWith('.') && m.scope.startsWith('.'), 'start_url en scope zijn relatief (GitHub Pages-subpad)');
  const sizes = m.icons.map((i) => i.sizes);
  assert.ok(sizes.includes('192x192') && sizes.includes('512x512'));
  assert.ok(m.icons.some((i) => i.purpose === 'maskable'));
  for (const i of m.icons) { assert.ok(!i.src.startsWith('/'), i.src); assert.ok(existsSync(path.join(root, i.src)), i.src); }
  assert.match(m.background_color, /^#[0-9a-f]{6}$/i);
});
test('index.html: relatieve paden, mobiele meta-tags en safe-area', () => {
  const html = read('index.html');
  assert.match(html, /viewport-fit=cover/);
  assert.match(html, /apple-mobile-web-app-capable/);
  assert.match(html, /rel="apple-touch-icon"/);
  assert.match(html, /rel="manifest"/);
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) { assert.ok(!m[1].startsWith('/') && !m[1].startsWith('http'), 'absoluut pad: ' + m[1]); assert.ok(existsSync(path.join(root, m[1])), m[1]); }
  assert.match(read('css/styles.css'), /env\(safe-area-inset-bottom/);
  assert.match(read('css/styles.css'), /overflow-x: hidden/);
});
test('GitHub Pages-subpad: geen absolute paden in code, css of service worker', () => {
  const files = [];
  const walk = (d) => { for (const n of readdirSync(path.join(root, d))) { const rel = path.posix.join(d, n); statSync(path.join(root, rel)).isDirectory() ? walk(rel) : files.push(rel); } };
  ['js', 'css'].forEach(walk); files.push('sw.js', 'index.html', 'manifest.webmanifest');
  for (const f of files.filter((x) => /\.(js|css|html|webmanifest)$/.test(x))) {
    const src = read(f);
    assert.ok(!/(?:src|href|url\(|fetch\(|register\()\s*=?\s*['"(]?\/[a-zA-Z]/.test(src.replace(/\/\/.*$/gm, '').replace(/https?:\/\/[^\s'")]+/g, '')), 'absoluut pad in ' + f);
  }
  assert.match(read('js/ui/pwa.js'), /register\('\.\/sw\.js', \{ scope: '\.\/' \}\)/);
});
test('service worker: precache is actueel en alle bestanden bestaan', () => {
  const { block } = currentBlock();
  assert.equal(block, render(computeAssets()), 'draai: node tools/update-sw.mjs');
  for (const a of computeAssets()) if (a !== './') assert.ok(existsSync(path.join(root, a)), a);
  const sw = read('sw.js');
  assert.ok(sw.includes(`CACHE_VERSION = '${VERSION}'`));
  assert.match(sw, /skipWaiting/); assert.match(sw, /clients\.claim/); assert.match(sw, /\.\/index\.html/);
  for (const need of ['./js/main.js', './css/styles.css', './icons/icon-192.png', './js/sim/engine.js']) assert.ok(computeAssets().includes(need), need);
});
test('versienummers zijn consistent (code, package.json, changelog, README)', () => {
  assert.equal(VERSION, '0.1.0');
  assert.equal(JSON.parse(read('package.json')).version, VERSION);
  assert.ok(read('CHANGELOG.md').includes(`## [${VERSION}]`) || read('CHANGELOG.md').includes(`V${VERSION}`));
  assert.ok(Number.isInteger(SAVE_VERSION) && SAVE_VERSION >= 1);
});
test('iconen hebben de juiste afmetingen', () => {
  const dim = (f) => { const b = readFileSync(path.join(root, f)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
  assert.deepEqual(dim('icons/icon-192.png'), [192, 192]);
  assert.deepEqual(dim('icons/icon-512.png'), [512, 512]);
  assert.deepEqual(dim('icons/icon-maskable-512.png'), [512, 512]);
  assert.deepEqual(dim('icons/apple-touch-icon.png'), [180, 180]);
});
test('documentatie en roadmap zijn aanwezig en compleet', () => {
  for (const f of ['README.md', 'ROADMAP.md', 'CHANGELOG.md', 'CLAUDE.md']) assert.ok(read(f).length > 300, f);
  const rm = read('ROADMAP.md');
  for (const v of ['V0.2.0', 'V0.3.0', 'V0.4.0', 'V0.5.0', 'V0.6.0', 'V0.7.0', 'V0.8.0', 'V0.9.0', 'V1.0.0']) assert.ok(rm.includes(v), v);
  const claude = read('CLAUDE.md');
  for (const w of ['architectuur', 'sim/', 'i18n', 'savegame', 'migratie', 'tests']) assert.ok(claude.toLowerCase().includes(w.toLowerCase()), w);
});
test('geen betaalde diensten of externe verzoeken in de code', () => {
  const walk = (d, out = []) => { for (const n of readdirSync(path.join(root, d))) { const rel = path.posix.join(d, n); statSync(path.join(root, rel)).isDirectory() ? walk(rel, out) : out.push(rel); } return out; };
  for (const f of walk('js')) { const src = read(f); assert.ok(!/fetch\(\s*['"]https?:/.test(src), f); assert.ok(!/<script[^>]+src=["']https?:/.test(src), f); }
  assert.ok(!/<script[^>]+src="https?:/.test(read('index.html')));
});
