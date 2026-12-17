import test from 'node:test';
import assert from 'node:assert/strict';
import { baseConfig, createLife, createRandomLife, advance, run, autoResolve, liveUntilDead, advanceFully } from './helpers.mjs';
import { tickMonth } from '../js/sim/engine.js';
import { playerAge, alive } from '../js/sim/people.js';
import { annualMortality, monthlyDeathChance } from '../js/sim/mortality.js';
import { validateCharacter, LOOKS_INTEL_BUDGET } from '../js/sim/state.js';
import { eligibleEvents } from '../js/sim/events.js';
import { EVENTS } from '../js/data/events.js';
import { netFromGross, processMonth, addTx, spend } from '../js/sim/finance.js';
import { DIFFICULTY } from '../js/sim/difficulty.js';
import { hire } from '../js/sim/work.js';
import { makeLog } from '../js/sim/log.js';

const life = (over) => createLife(baseConfig(over));

test('personagecreatie: geldige invoer geeft geen fouten, ongeldige wel', () => {
  assert.deepEqual(validateCharacter(baseConfig()), {});
  const e = validateCharacter({ ...baseConfig(), first: '   ', last: '', birthYear: 1800, talents: ['a', 'b', 'c'], traits: ['x'], looks: 95, intel: 95, country: 'zz', city: '', gender: 'q', wealth: 9, difficulty: 'god' });
  for (const k of ['first', 'last', 'birthYear', 'talents', 'traits', 'points', 'country', 'city', 'gender', 'wealth', 'difficulty']) assert.ok(e[k], 'fout voor ' + k);
  assert.ok(validateCharacter(baseConfig({ birthYear: 'abc' })).birthYear);
  assert.ok(validateCharacter(baseConfig({ birthYear: 2099 })).birthYear);
  assert.ok(validateCharacter(baseConfig({ looks: 90, intel: 90 })).points === 'err.points_budget');
  assert.ok(LOOKS_INTEL_BUDGET >= 120);
});
test('geboorte: gezin, startstatistieken en lege rekening', () => {
  const s = life();
  assert.equal(s.ageM, 0);
  assert.equal(alive(s, 'mother').length, 1);
  assert.equal(alive(s, 'father').length, 1);
  assert.equal(s.bank.balance, 0);
  for (const k of ['health', 'happy', 'intel', 'looks', 'energy', 'fitness']) assert.ok(s.stats[k] >= 0 && s.stats[k] <= 100);
  for (const p of s.people) { assert.ok(p.first && p.last && Array.isArray(p.traits) && p.traits.length === 2); assert.ok(p.rel >= 0 && p.rel <= 100); }
});
test('willekeurig leven: unieke personages voor verschillende seeds, reproduceerbaar voor dezelfde seed', () => {
  const a = createRandomLife('normal', 1), b = createRandomLife('normal', 1), c = createRandomLife('normal', 2);
  assert.deepEqual(a.char, b.char);
  assert.notDeepEqual(a.char, c.char);
  for (let i = 1; i < 30; i++) {
    const s = createRandomLife(['easy', 'normal', 'hard'][i % 3], i * 7919);
    assert.deepEqual(validateCharacter({ ...s.char, wealth: s.family.wealth, looks: s.stats.looks, intel: s.stats.intel, difficulty: s.difficulty }), {}, 'seed ' + i);
  }
});
test('+1 maand: precies één maand per tick, actiepunten worden hersteld', () => {
  const s = life();
  s.ap = 0;
  advance(s, s, 1);
  assert.equal(s.ageM, 1);
  assert.equal(s.ap, DIFFICULTY.normal.apMax);
  assert.equal(s.remaining, 0);
});
test('+1 jaar: simuleert intern twaalf maanden (met onderbrekingen door keuzes)', () => {
  let ticks = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const s = life({ seed });
    const start = s.ageM;
    advanceFully(s, 12);
    assert.ok(s.dead || s.ageM === start + 12, `seed ${seed}: ${s.ageM}`);
    if (!s.dead) assert.equal(s.counters.months, 12);
    ticks++;
  }
  assert.equal(ticks, 20);
});
test('gebeurtenis onderbreekt het jaar; resterende maanden blijven staan tot de keuze is gemaakt', () => {
  let found = false;
  for (let seed = 1; seed < 200 && !found; seed++) {
    const s = life({ seed });
    advance(s, s, 12);
    if (s.pending) {
      found = true;
      assert.ok(s.remaining > 0 || s.ageM === 12, 'rest onthouden');
      const age = s.ageM;
      run(s, s); // doet niets zolang er een keuze open staat
      assert.equal(s.ageM, age, 'simulatie staat stil tijdens openstaande keuze');
      advance(s, s, 1);
      assert.equal(s.ageM, age, 'ook +1 maand doet niets zolang keuze open staat');
      autoResolve(s);
      assert.equal(s.pending, null);
      run(s, s);
      assert.ok(s.ageM > age || s.pending || s.dead);
    }
  }
  assert.ok(found, 'er moet minstens één onderbreking optreden');
});
test('simulatie is deterministisch voor dezelfde seed en keuzes', () => {
  const run1 = liveUntilDead(life({ seed: 77 }), {}, 30), run2 = liveUntilDead(life({ seed: 77 }), {}, 30);
  assert.equal(run1.ageM, run2.ageM);
  assert.equal(Math.round(run1.bank.balance), Math.round(run2.bank.balance));
  assert.equal(run1.log.length, run2.log.length);
});
test('hele levensloop: school, werk, pensioen en overlijden worden doorlopen', () => {
  const stages = new Set(); let retired = 0, worked = 0, graduatedSecondary = 0, died = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const s = life({ seed, difficulty: 'normal' });
    for (let y = 0; y < 130 && !s.dead; y++) {
      advanceFully(s, 12, { field: seed % 2 ? 'zakelijk' : null });
      stages.add(s.edu.stage);
      if (s.work.job) worked++;
    }
    assert.ok(s.dead, 'seed ' + seed + ' moet uiteindelijk overlijden');
    died++;
    if (s.work.retired) retired++;
    if (s.edu.level >= 1) graduatedSecondary++;
    assert.ok(Math.floor(s.dead.ageM / 12) <= 125);
    assert.equal(s.pending, null);
  }
  for (const st of ['primary', 'secondary', 'done']) assert.ok(stages.has(st), 'fase ' + st);
  assert.ok(retired > 5, 'pensioen komt voor: ' + retired);
  assert.ok(worked > 0 && graduatedSecondary > 20 && died === 40);
});
test('natuurlijke veroudering: gezondheid daalt op hoge leeftijd, gemiddelde levensduur is realistisch', () => {
  const ages = [];
  for (let seed = 1; seed <= 60; seed++) ages.push(Math.floor(liveUntilDead(life({ seed: seed * 31 })).dead.ageM / 12));
  const avg = ages.reduce((a, b) => a + b, 0) / ages.length;
  assert.ok(avg > 62 && avg < 92, 'gemiddelde leeftijd ' + avg);
  assert.ok(Math.max(...ages) > 85);
});
test('sterftekans: stijgt met leeftijd, moeilijkheid en slechte gezondheid', () => {
  assert.ok(annualMortality(90) > annualMortality(60));
  assert.ok(annualMortality(60) > annualMortality(30));
  assert.ok(monthlyDeathChance(70, 20) > monthlyDeathChance(70, 90));
  assert.ok(monthlyDeathChance(70, 60, DIFFICULTY.hard.death) > monthlyDeathChance(70, 60, DIFFICULTY.easy.death));
  for (const a of [0, 1, 10, 50, 100, 120]) { const q = monthlyDeathChance(a); assert.ok(q > 0 && q < 1); }
});
test('hardcore kent meer sterfte dan makkelijk', () => {
  const avg = (d) => { let t = 0; for (let s = 1; s <= 40; s++) t += liveUntilDead(life({ seed: s * 13, difficulty: d })).dead.ageM / 12; return t / 40; };
  assert.ok(avg('easy') > avg('hard') + 2);
});
test('stats blijven altijd tussen 0 en 100 en geld is een eindig getal', () => {
  for (let seed = 1; seed <= 25; seed++) {
    const s = life({ seed, difficulty: ['easy', 'normal', 'hard'][seed % 3] });
    for (let y = 0; y < 100 && !s.dead; y++) {
      advanceFully(s, 12);
      for (const k of Object.keys(s.stats)) assert.ok(s.stats[k] >= 0 && s.stats[k] <= 100 && Number.isFinite(s.stats[k]), `${k}=${s.stats[k]} seed ${seed}`);
      assert.ok(Number.isFinite(s.bank.balance));
    }
  }
});
test('eigenschappen hebben invloed: studieus presteert beter op school dan lui', () => {
  const avgGrade = (traits) => { let sum = 0; for (let seed = 1; seed <= 30; seed++) { const s = life({ seed, traits, intel: 60, looks: 60 }); advanceFully(s, 12 * 11); sum += s.edu.grades; } return sum / 30; };
  assert.ok(avgGrade(['studieus']) > avgGrade(['lui']) + 3);
});
test('geheugen: log en transactiegeschiedenis blijven begrensd', () => {
  const s = life({ seed: 5 });
  for (let i = 0; i < 1200; i++) { addTx(s, 1, 'x'); makeLog(s)('x'); }
  assert.ok(s.bank.tx.length <= 400);
  assert.ok(s.log.length <= 400);
});

// ---- Gebeurtenissen ----
test('minimaal 60 unieke gebeurtenissen, verdeeld over alle levensfasen', () => {
  assert.ok(EVENTS.length >= 60, String(EVENTS.length));
  assert.equal(new Set(EVENTS.map((e) => e.id)).size, EVENTS.length);
  const phase = (e) => (e.age[0] <= 5 ? 'baby' : e.age[0] <= 11 ? 'kind' : e.age[0] <= 17 ? 'tiener' : e.age[0] <= 29 ? 'jong' : e.age[0] <= 59 ? 'volwassen' : 'senior');
  const counts = {};
  for (const e of EVENTS) counts[phase(e)] = (counts[phase(e)] || 0) + 1;
  for (const p of ['baby', 'kind', 'tiener', 'jong', 'volwassen', 'senior']) assert.ok(counts[p] >= 5, `${p}: ${counts[p]}`);
  for (const e of EVENTS) { assert.ok(e.ch.length >= 2, e.id); for (const c of e.ch) { const sum = c.o.reduce((a, o) => a + o[0], 0); assert.ok(Math.abs(sum - 1) < 1e-9, `${e.id} kansen sommeren tot ${sum}`); } }
});
test('gebeurtenissen herhalen niet voortdurend: eenmalige komen nooit dubbel voor, herhaalbare hebben een cooldown', () => {
  for (let seed = 1; seed <= 25; seed++) {
    const s = life({ seed });
    const seen = new Map();
    for (let y = 0; y < 100 && !s.dead; y++) {
      advance(s, s, 12);
      while (s.pending) {
        const id = s.pending.id; const prev = seen.get(id);
        if (!id.startsWith('sys_')) {
          const ev = EVENTS.find((e) => e.id === id);
          if (prev !== undefined) { assert.ok(ev.cd, `${id} is eenmalig maar kwam terug`); assert.ok(s.ageM - prev >= ev.cd, `${id} te snel herhaald`); }
          seen.set(id, s.ageM);
        }
        autoResolve(s); run(s, s);
      }
    }
  }
});
test('leeftijdsgrenzen en vereisten van gebeurtenissen worden gerespecteerd', () => {
  const s = life({ seed: 3 });
  advanceFully(s, 12 * 2);
  const ids = eligibleEvents(s).map((e) => e.id);
  assert.ok(!ids.includes('midlife_crisis') && !ids.includes('lottery_ticket') && !ids.includes('friend_passes'));
  for (const e of eligibleEvents(s)) assert.ok(playerAge(s) >= e.age[0] && playerAge(s) <= e.age[1]);
});
test('gebeurtenis met kosten: onvoldoende saldo → keuze geweigerd, voldoende saldo → afgeschreven', async () => {
  const { resolveChoice } = await import('../js/sim/events.js');
  const s = life({ seed: 11 });
  s.ageM = 12 * 16;
  s.pending = { id: 'driving_lesson', ctx: { name: 'Test' } };
  s.bank.balance = 10;
  const r = resolveChoice(s, s, 0);
  assert.equal(r.ok, false); assert.equal(r.why, 'err.afford'); assert.ok(s.pending, 'blijft openstaan');
  s.bank.balance = 2000;
  const r2 = resolveChoice(s, s, 0);
  assert.equal(r2.ok, true);
  assert.ok(s.bank.balance <= 1500 + 1, 'kosten afgeschreven: ' + s.bank.balance);
  assert.equal(s.pending, null);
  assert.ok(r2.result.length > 0 && r2.title.length > 0);
});
test('ongeldige keuze-index en keuze zonder openstaande gebeurtenis geven een nette fout', async () => {
  const { resolveChoice } = await import('../js/sim/events.js');
  const s = life();
  assert.equal(resolveChoice(s, s, 0).ok, false);
  s.pending = { id: 'first_word', ctx: { name: 'T', mother: 'M' } };
  assert.equal(resolveChoice(s, s, 99).ok, false);
  assert.equal(resolveChoice(s, s, -1).ok, false);
  s.pending = { id: 'bestaat_niet', ctx: {} };
  assert.equal(resolveChoice(s, s, 0).ok, false);
});
test('moeilijkheid schaalt negatieve effecten: hardcore doet meer pijn dan makkelijk', async () => {
  const { applyFx } = await import('../js/sim/events.js');
  const mk = (d) => { const s = life({ difficulty: d }); s.stats.health = 80; applyFx(s, s, { health: -10 }, {}, 'x'); return 80 - s.stats.health; };
  assert.ok(mk('hard') > mk('normal') && mk('normal') > mk('easy'));
  assert.equal(Math.round(mk('normal')), 10);
});

// ---- Financiën ----
test('bankrekening: maandelijkse verwerking, saldo en transactiegeschiedenis kloppen', () => {
  const s = life({ seed: 2 });
  s.ageM = 12 * 25; s.edu.stage = 'done'; s.edu.level = 1;
  hire(s, 'administratief', s, makeLog(s));
  const gross = s.work.job.pay;
  const before = s.bank.balance;
  const res = processMonth(s);
  assert.ok(res.inc > 0 && res.exp > 0);
  assert.ok(Math.abs(s.bank.balance - (before + res.inc - res.exp)) < 2);
  assert.ok(s.bank.tx.some((x) => x.l === 'Salaris (netto)' && x.a > 0));
  assert.ok(netFromGross(gross) < gross && netFromGross(gross) > gross * 0.55);
  assert.equal(netFromGross(0), 0);
});
test('uitgaven: opname boven saldo mislukt, voldoende saldo lukt', () => {
  const s = life();
  s.bank.balance = 50;
  assert.equal(spend(s, 80, 'x'), false); assert.equal(s.bank.balance, 50);
  assert.equal(spend(s, 30, 'x'), true); assert.equal(s.bank.balance, 20);
  assert.equal(spend(s, -5, 'x'), false);
});
test('rood staan kost rente maar schulden lopen niet exponentieel uit de hand', () => {
  const s = life({ seed: 4 });
  s.ageM = 12 * 30; s.bank.balance = -3000; s.lifestyle = 2; s.housing = 'apartment';
  for (let i = 0; i < 240; i++) { s.ageM += 1; processMonth(s); }
  assert.ok(s.bank.balance > -200000, 'saldo ' + s.bank.balance);
  assert.equal(s.lifestyle, 0, 'schuldeisers dwingen tot bezuinigen');
});
test('zakgeld, startkapitaal op 18 en werkloosheid/bijstand worden uitbetaald', () => {
  const rich = life({ seed: 8, wealth: 4 });
  advanceFully(rich, 12 * 18);
  assert.ok(rich.bank.tx.some((x) => x.l === 'Zakgeld'));
  assert.ok(rich.bank.tx.some((x) => x.l.startsWith('Startkapitaal')), 'startkapitaal op 18');
  const s = life({ seed: 9 });
  s.ageM = 12 * 30; s.edu.stage = 'done'; s.edu.level = 1;
  processMonth(s);
  assert.ok(s.bank.tx.some((x) => x.l === 'Bijstand' || x.l.startsWith('Aanvulling')), 'werkloze volwassene krijgt vangnet');
});
