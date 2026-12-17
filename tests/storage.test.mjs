import test from 'node:test';
import assert from 'node:assert/strict';
import { memStorage, memBackend, baseConfig, createLife, createStorage } from './helpers.mjs';
import { migrate, migrations, SaveVersionError, validateSave } from '../js/core/migrations.js';
import { StorageError, MAX_SAVES } from '../js/core/storage.js';
import { SAVE_VERSION } from '../js/version.js';
import { advance } from '../js/sim/engine.js';

const life = (seed = 1) => createLife(baseConfig({ seed }));

test('opslaan en laden geeft identieke savegame', () => {
  const st = memStorage();
  const s = life();
  advance(s, s, 30);
  st.saveGame(s);
  const loaded = st.loadGame(s.id);
  assert.deepEqual(JSON.parse(JSON.stringify(loaded)), JSON.parse(JSON.stringify(s)));
  assert.equal(st.listSaves().length, 1);
  assert.equal(st.listSaves()[0].name, 'Test Speler');
});
test('verwijderen haalt savegame uit lijst en opslag', () => {
  const b = memBackend(); const st = createStorage(b);
  const s = life(); st.saveGame(s);
  st.deleteSave(s.id);
  assert.equal(st.listSaves().length, 0);
  assert.throws(() => st.loadGame(s.id), (e) => e.code === 'missing');
  assert.equal([...b._m.keys()].filter((k) => k.startsWith('lu.save.')).length, 0);
});
test('export en import: roundtrip maakt een kopie met nieuw id', () => {
  const st = memStorage();
  const s = life(); advance(s, s, 20); st.saveGame(s);
  const text = st.exportSave(s);
  const imported = st.importSave(text);
  assert.notEqual(imported.id, s.id, 'bestaande save wordt nooit overschreven');
  assert.equal(imported.ageM, s.ageM);
  assert.equal(st.listSaves().length, 2);
});
test('import: ongeldige invoer wordt netjes geweigerd', () => {
  const st = memStorage();
  const bad = (txt, code) => assert.throws(() => st.parseImport(txt), (e) => e instanceof StorageError && e.code === code, String(txt).slice(0, 30));
  bad('geen json', 'parse');
  bad('', 'parse');
  bad('null', 'notgame');
  bad('42', 'notgame');
  bad(JSON.stringify({ app: 'ander-spel', save: {} }), 'notgame');
  bad(JSON.stringify({ app: 'life-unlocked' }), 'notgame');
  bad(JSON.stringify({ id: 'x' }), 'corrupt');
  bad(JSON.stringify([1, 2, 3]), 'corrupt');
});
test('import: gewijzigde export faalt op controlesom', () => {
  const st = memStorage();
  const s = life();
  const env = JSON.parse(st.exportSave(s));
  env.save.bank.balance = 1e9;
  assert.throws(() => st.parseImport(JSON.stringify(env)), (e) => e.code === 'checksum');
});
test('import: savegame van nieuwere versie wordt geweigerd', () => {
  const st = memStorage();
  const s = life(); s.v = SAVE_VERSION + 5;
  assert.throws(() => st.parseImport(JSON.stringify(s)), (e) => e.code === 'newer');
});
test('import: bare savegame zonder envelop werkt ook', () => {
  const st = memStorage();
  const s = life();
  const got = st.parseImport(JSON.stringify(s));
  assert.equal(got.char.first, 'Test');
});
test('import: ongeldige waarden in de save (NaN, negatieve leeftijd) worden gevonden', () => {
  const s = life();
  const mk = (fn) => { const c = JSON.parse(JSON.stringify(s)); fn(c); return validateSave(c); };
  assert.equal(mk((c) => (c.ageM = -4)).ok, false);
  assert.equal(mk((c) => (c.stats.health = 'veel')).ok, false);
  assert.equal(mk((c) => (c.bank = null)).ok, false);
  assert.equal(mk((c) => (c.difficulty = 'god')).ok, false);
  assert.equal(mk(() => {}).ok, true);
});
test('maximaal aantal savegames wordt afgedwongen', () => {
  const st = memStorage();
  for (let i = 0; i < MAX_SAVES; i++) st.saveGame(life(i + 1));
  assert.throws(() => st.saveGame(life(999)), (e) => e.code === 'full');
});
test('opslag vol (quota) geeft StorageError in plaats van crash', () => {
  const b = memBackend();
  b.setItem = () => { throw new Error('QuotaExceededError'); };
  const st = createStorage(b);
  assert.throws(() => st.saveGame(life()), (e) => e.code === 'quota');
});
test('beschadigde opgeslagen JSON crasht niet', () => {
  const b = memBackend(); const st = createStorage(b);
  b.setItem('lu.index', '{kapot'); b.setItem('lu.settings', 'xx'); b.setItem('lu.profile', '[');
  assert.deepEqual(st.listSaves(), []);
  assert.equal(st.getSettings().lang, 'nl');
  assert.equal(st.getProfile().lives, 0);
});
test('instellingen en profiel worden bewaard en wipeAll wist alles', () => {
  const st = memStorage();
  st.setSettings({ bigText: true });
  assert.equal(st.getSettings().bigText, true);
  const p = st.getProfile(); p.lives = 3; st.setProfile(p);
  assert.equal(st.getProfile().lives, 3);
  st.saveGame(life());
  st.wipeAll();
  assert.equal(st.listSaves().length, 0);
  assert.equal(st.getProfile().lives, 0);
});

// ---- Migraties ----
test('migratie: v0-prototypesave wordt naar huidige versie gemigreerd', () => {
  const s = JSON.parse(JSON.stringify(life()));
  delete s.v; delete s.bank; s.money = 321;
  const m = migrate(s);
  assert.equal(m.v, SAVE_VERSION);
  assert.equal(m.bank.balance, 321);
  assert.ok(Array.isArray(m.bank.tx));
});
test('migratie: opeenvolgende stappen en ontbrekende stap', () => {
  const table = { 1: (s) => ({ ...s, a: 1 }), 2: (s) => ({ ...s, b: s.a + 1 }) };
  const out = migrate({ v: 1 }, 3, table);
  assert.deepEqual([out.a, out.b, out.v], [1, 2, 3]);
  assert.throws(() => migrate({ v: 0 }, 2, table), SaveVersionError);
  assert.throws(() => migrate({ v: 9 }, 3, table), SaveVersionError);
  assert.throws(() => migrate(null), SaveVersionError);
});
test('migratie: bestaande tabel dekt alle versies tot SAVE_VERSION', () => {
  for (let v = 0; v < SAVE_VERSION; v++) assert.equal(typeof migrations[v], 'function', 'migratie van v' + v);
});
