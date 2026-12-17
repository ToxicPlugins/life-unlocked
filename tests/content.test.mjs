import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import './helpers.mjs';
import { dict } from '../js/i18n/nl.js';
import { events, ambient } from '../js/i18n/nl.events.js';
import { EVENTS, AMBIENT } from '../js/data/events.js';
import { JOBS } from '../js/data/jobs.js';
import { FIELD_IDS } from '../js/data/jobs.js';
import { COUNTRIES } from '../js/data/countries.js';
import { NAMES } from '../js/data/names.js';
import { TRAIT_IDS, TALENT_IDS, WEALTH } from '../js/data/traits.js';
import { HOUSING, LIFESTYLE } from '../js/sim/finance.js';
import { ACTIVITIES } from '../js/sim/actions.js';
import { CHANGELOG } from '../js/data/changelog.js';
import { VERSION } from '../js/version.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const walk = (d, out = []) => { for (const n of readdirSync(d)) { const f = path.join(d, n); statSync(f).isDirectory() ? walk(f, out) : out.push(f); } return out; };
const jsFiles = walk(path.join(root, 'js')).filter((f) => f.endsWith('.js') && !f.includes('/i18n/'));

test('elke vertaalsleutel die in de code wordt gebruikt bestaat in het Nederlands', () => {
  const missing = new Set();
  for (const f of jsFiles) {
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(/\bt\('([^']+)'/g)) if (!m[1].endsWith('.') && !(m[1] in dict)) missing.add(m[1]);
    for (const m of src.matchAll(/'((?:err|work|rel|edu|act|fin|cause)\.[a-z_0-9.]+)'/g)) if (!(m[1] in dict) && !m[1].endsWith('.')) missing.add(m[1]);
  }
  assert.deepEqual([...missing], []);
});
test('dynamische vertaalfamilies zijn compleet (banen, eigenschappen, landen, ...)', () => {
  const need = [];
  for (const id of Object.keys(JOBS)) need.push('job.' + id);
  for (const id of TRAIT_IDS) need.push('trait.' + id);
  for (const id of TALENT_IDS) need.push('talent.' + id);
  for (const c of COUNTRIES) need.push('country.' + c.id);
  for (const id of FIELD_IDS) need.push('field.' + id, 'field.' + id + '.desc');
  for (const w of WEALTH) need.push('wealth.' + w, 'wealth.' + w + '.desc');
  for (const k of Object.keys(HOUSING)) need.push('housing.' + k);
  for (const l of LIFESTYLE) need.push('lifestyle.' + l.id, 'lifestyle.' + l.id + '.desc');
  for (const id of Object.keys(ACTIVITIES)) need.push('act.' + id, 'act.' + id + '.desc', 'act.' + id + '.done');
  for (const d of ['easy', 'normal', 'hard']) need.push('diff.' + d, 'diff.' + d + '.desc');
  for (const s of ['health', 'happy', 'intel', 'looks', 'energy', 'fitness', 'money']) need.push('stat.' + s);
  for (const s of ['primary', 'secondary', 'higher']) need.push('stage.' + s, 'log.graduated.' + s);
  for (const r of ['mother', 'father', 'sibling', 'friend', 'partner', 'ex', 'late_partner']) need.push('role.' + r);
  for (const g of ['m', 'f', 'x']) need.push('gender.' + g);
  for (const t of ['life', 'activities', 'people', 'career', 'money']) need.push('tab.' + t);
  for (const c of ['parse', 'notgame', 'checksum', 'newer', 'corrupt', 'full', 'quota']) need.push('saves.err.' + c);
  for (const c of ['accident', 'cancer', 'health', 'heart', 'illness', 'infant', 'old', 'pneumonia', 'stroke']) need.push('cause.' + c);
  for (const c of ['people.family', 'people.partner', 'people.friends']) need.push(c);
  assert.deepEqual(need.filter((k) => !(k in dict)), []);
});
test('elke landcode heeft een naamgroep met voor- en achternamen', () => {
  for (const c of COUNTRIES) { const g = NAMES[c.grp]; assert.ok(g && g.m.length >= 6 && g.f.length >= 6 && g.l.length >= 6, c.id); assert.ok(c.cities.length >= 3 && c.wage > 0); }
});
test('elke gebeurtenis heeft teksten die kloppen met keuzes en uitkomsten', () => {
  const problems = [];
  for (const e of EVENTS) {
    const x = events[e.id];
    if (!x) { problems.push('geen tekst: ' + e.id); continue; }
    if (!x.t || !x.d) problems.push('titel/omschrijving ontbreekt: ' + e.id);
    if (x.c.length !== e.ch.length) { problems.push(`keuzes ${e.id}: ${x.c.length} ≠ ${e.ch.length}`); continue; }
    e.ch.forEach((c, i) => { if (!x.c[i].l) problems.push(`label ${e.id}[${i}]`); if (x.c[i].r.length !== c.o.length) problems.push(`uitkomsten ${e.id}[${i}]: ${x.c[i].r.length} ≠ ${c.o.length}`); if (x.c[i].r.some((r) => !r)) problems.push(`leeg resultaat ${e.id}[${i}]`); });
  }
  assert.deepEqual(problems, []);
  for (const id of ['sys_graduate', 'sys_retire']) assert.ok(events[id]);
  for (const id of Object.keys(events)) assert.ok(id.startsWith('sys_') || EVENTS.some((e) => e.id === id), 'wees-tekst: ' + id);
});
test('plaatshouders in gebeurtenisteksten verwijzen alleen naar bestaande personen of nieuwe personen', () => {
  const known = new Set(['name', 'mother', 'father', 'sibling', 'friend', 'partner', 'newfriend', 'newpartner']);
  for (const [id, x] of Object.entries(events)) {
    const all = [x.t, x.d, ...x.c.flatMap((c) => [c.l, ...c.r])].join(' ');
    for (const m of all.matchAll(/\{(\w+)\}/g)) assert.ok(known.has(m[1]), `${id}: onbekende plaatshouder {${m[1]}}`);
    const ev = EVENTS.find((e) => e.id === id);
    if (!ev) continue;
    const needs = ev.needs || [];
    for (const role of ['mother', 'father', 'sibling', 'friend', 'partner']) {
      const headText = [x.t, x.d, ...x.c.map((c) => c.l)].join(' ');
      if (headText.includes('{' + role + '}')) assert.ok(needs.includes(role), `${id}: {${role}} in tekst maar niet in needs`);
    }
    const resText = x.c.map((c, i) => c.r.map((r, j) => ({ r, fx: ev.ch[i].o[j][1] })));
    for (const row of resText) for (const { r, fx } of row) {
      if (r.includes('{newfriend}')) assert.ok(fx.friend, `${id}: {newfriend} zonder friend-effect`);
      if (r.includes('{newpartner}')) assert.ok(fx.date, `${id}: {newpartner} zonder date-effect`);
    }
  }
});
test('sfeerberichten: alle teksten bestaan', () => {
  assert.ok(AMBIENT.length >= 15);
  for (const [, , , key] of AMBIENT) assert.ok(ambient[key] && dict[key] === undefined, key);
});
test('updategeschiedenis bevat de huidige versie bovenaan', () => {
  assert.equal(CHANGELOG[0].version, VERSION);
  assert.ok(CHANGELOG[0].items.length >= 5);
});
test('geen hardcoded Nederlandse UI-tekst in schermen buiten het vertaalbestand (steekproef op titels)', () => {
  for (const f of walk(path.join(root, 'js/ui')).filter((x) => x.endsWith('.js'))) {
    const src = readFileSync(f, 'utf8');
    for (const word of ['Nieuw leven', 'Instellingen', 'Statistieken', 'Savegames', 'Verwijderen']) assert.ok(!src.includes(`'${word}'`), `${path.basename(f)} bevat hardcoded '${word}'`);
  }
});
