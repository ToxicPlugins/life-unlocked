import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../js/core/rng.js';
import { hashString, cleanName, formatMoney, clamp } from '../js/core/util.js';
import { t, registerLanguage, setLanguage, availableLanguages, getLanguage } from '../js/core/i18n.js';
import '../js/i18n/index.js';

test('rng: zelfde seed geeft dezelfde reeks', () => {
  const a = createRng(42), b = createRng(42);
  for (let i = 0; i < 50; i++) assert.equal(a.next(), b.next());
  assert.notEqual(createRng(1).next(), createRng(2).next());
});
test('rng: int, chance en weighted blijven binnen grenzen', () => {
  const r = createRng(7);
  for (let i = 0; i < 1000; i++) { const v = r.int(3, 9); assert.ok(v >= 3 && v <= 9); }
  assert.equal(r.chance(0), false);
  assert.equal(r.chance(1.01), true);
  assert.equal(r.weighted(['a', 'b'], (x) => (x === 'b' ? 1 : 0)), 'b');
  assert.equal(r.weighted(['a'], () => 0), null);
});
test('util: clamp, cleanName, formatMoney, hashString', () => {
  assert.equal(clamp(150), 100); assert.equal(clamp(-5), 0);
  assert.equal(cleanName('  <b>Jan\u0000  Klaassen</b> '), 'bJan Klaassen/b');
  assert.equal(cleanName('x'.repeat(100)).length, 24);
  assert.equal(formatMoney(1234567), '€ 1.234.567');
  assert.equal(formatMoney(-50), '-€ 50');
  assert.equal(hashString('abc'), hashString('abc'));
  assert.notEqual(hashString('abc'), hashString('abd'));
});
test('i18n: nl standaard, interpolatie, terugval en extra taal', () => {
  assert.equal(getLanguage(), 'nl');
  assert.equal(t('menu.new'), 'Nieuw leven');
  assert.equal(t('log.birthday', { age: 5 }), 'Je bent nu 5 jaar.');
  assert.equal(t('bestaat.niet'), 'bestaat.niet');
  registerLanguage('xx', { name: 'Testtaal', dict: { 'menu.new': 'New life' } });
  assert.ok(availableLanguages().some((l) => l.code === 'xx'));
  setLanguage('xx');
  assert.equal(t('menu.new'), 'New life');
  assert.equal(t('menu.stats'), 'Statistieken', 'ontbrekende sleutel valt terug op Nederlands');
  setLanguage('onbekend');
  assert.equal(getLanguage(), 'xx', 'onbekende taalcode wordt genegeerd');
  setLanguage('nl');
});
