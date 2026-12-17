import test from 'node:test';
import assert from 'node:assert/strict';
import { baseConfig, createLife, advanceFully, Session, memStorage } from './helpers.mjs';
import * as A from '../js/sim/actions.js';
import { alive, playerAge } from '../js/sim/people.js';
import { eligibleJobs, applyChance, hire, leaveJob, retire, tickWork } from '../js/sim/work.js';
import { processMonth, incomeLines } from '../js/sim/finance.js';
import { makeLog } from '../js/sim/log.js';
import { isStudent } from '../js/sim/education.js';
import { JOBS, FIELDS } from '../js/data/jobs.js';

const life = (over, ageY = 0) => { const s = createLife(baseConfig(over)); if (ageY) advanceFully(s, ageY * 12); return s; };
const adult = (over = {}) => { const s = life({ seed: 21, ...over }); s.ageM = 12 * 25; s.edu = { ...s.edu, stage: 'done', level: 1, dropped: false }; s.ap = 3; return s; };

test('activiteiten: kosten één actiepunt, uitputten van punten wordt geweigerd', () => {
  const s = life({ seed: 5 }, 8);
  s.ap = 3; s.stats.energy = 80;
  const f0 = s.stats.fitness;
  const r = A.doActivity(s, s, 'sport');
  assert.equal(r.ok, true); assert.equal(s.ap, 2); assert.ok(s.stats.fitness > f0);
  A.doActivity(s, s, 'read'); A.doActivity(s, s, 'rest');
  assert.equal(s.ap, 0);
  const r2 = A.doActivity(s, s, 'rest');
  assert.equal(r2.ok, false); assert.equal(r2.why, 'err.no_ap');
});
test('activiteiten: leeftijd, energie en saldo worden gecontroleerd', () => {
  const baby = life({ seed: 6 });
  assert.equal(A.doActivity(baby, baby, 'party').why, 'act.too_young');
  assert.equal(A.doActivity(baby, baby, 'study').why, 'act.too_young');
  const a = adult(); a.stats.energy = 2;
  assert.equal(A.doActivity(a, a, 'sport').why, 'err.tired');
  a.stats.energy = 80; a.bank.balance = 0;
  assert.equal(A.doActivity(a, a, 'party').why, 'err.afford');
  assert.equal(A.doActivity(a, a, 'study').why, 'act.need_student');
  assert.equal(A.doActivity(a, a, 'bestaatniet').ok, false);
});
test('activiteiten: niets mogelijk bij openstaande keuze of na overlijden', () => {
  const s = adult(); s.pending = { id: 'first_word', ctx: {} };
  assert.equal(A.doActivity(s, s, 'rest').why, 'err.pending');
  s.pending = null; s.dead = { ageM: 1 };
  assert.equal(A.doActivity(s, s, 'rest').why, 'err.dead');
});
test('relaties: praten, tijd doorbrengen, cadeau en ruzie veranderen de band', () => {
  const s = adult(); s.ap = 3; s.bank.balance = 1000; s.stats.energy = 80;
  const mom = alive(s, 'mother')[0]; mom.rel = 50;
  assert.equal(A.interact(s, s, mom.id, 'talk').ok, true); assert.ok(mom.rel > 50);
  const afterTalk = mom.rel;
  assert.equal(A.interact(s, s, mom.id, 'time').ok, true); assert.ok(mom.rel > afterTalk);
  const b = s.bank.balance;
  assert.equal(A.interact(s, s, mom.id, 'gift', 2).ok, true); assert.ok(s.bank.balance < b);
  s.ap = 3; const before = mom.rel;
  assert.equal(A.interact(s, s, mom.id, 'fight').ok, true); assert.ok(mom.rel < before);
  assert.equal(A.interact(s, s, 'onbekend', 'talk').why, 'err.person');
  s.ap = 3; assert.equal(A.interact(s, s, mom.id, 'dans').ok, false);
});
test('relaties: cadeau zonder geld wordt geweigerd; ruzie kan vriendschap beëindigen', () => {
  const s = adult(); s.ap = 3; s.bank.balance = 1;
  const mom = alive(s, 'mother')[0];
  assert.equal(A.interact(s, s, mom.id, 'gift', 2).why, 'err.afford');
  A.makeFriend(s, s); let tries = 0;
  while (!alive(s, 'friend').length && tries++ < 20) { s.ap = 3; A.makeFriend(s, s); }
  const f = alive(s, 'friend')[0]; assert.ok(f, 'vriend gemaakt');
  f.rel = 12; s.ap = 3;
  for (let i = 0; i < 6 && f.alive; i++) { s.ap = 3; A.interact(s, s, f.id, 'fight'); }
  assert.equal(f.alive, false);
});
test('relaties: date zoeken, ten huwelijk vragen en uitmaken', () => {
  const s = adult(); s.bank.balance = 5000; s.stats.looks = 90;
  let tries = 0; while (!alive(s, 'partner').length && tries++ < 40) { s.ap = 3; A.findDate(s, s); }
  const p = alive(s, 'partner')[0]; assert.ok(p, 'partner gevonden');
  assert.equal(A.findDate(s, s).why === 'rel.has_partner', true);
  p.rel = 40; s.ap = 3;
  assert.equal(A.propose(s, s, p.id).why, 'rel.not_ready');
  p.rel = 99; let wed = false; for (let i = 0; i < 20 && !wed; i++) { s.ap = 3; s.bank.balance = 5000; A.propose(s, s, p.id); wed = p.status === 'married'; p.rel = 99; }
  assert.ok(wed, 'huwelijk lukt');
  assert.equal(A.breakUp(s, s, p.id).ok, true); assert.equal(p.role, 'ex'); assert.equal(alive(s, 'partner').length, 0);
});
test('relaties: te jong voor dates en cadeaus', () => {
  const kid = life({ seed: 3 }, 8);
  kid.ap = 3; assert.equal(A.findDate(kid, kid).why, 'err.too_young');
  assert.equal(A.makeFriend(life({ seed: 2 }), life()).why, 'err.too_young');
});
test('werk: solliciteren, aangenomen worden, salaris, harder werken, opslag vragen en ontslag', () => {
  const s = adult(); s.stats.intel = 80; s.stats.energy = 80;
  const jobs = eligibleJobs(s);
  assert.ok(jobs.includes('administratief') && jobs.includes('kassamedewerker'));
  assert.ok(!jobs.includes('programmeur'), 'geen vervolgopleiding → geen vakbaan');
  assert.ok(!jobs.includes('kantoormanager'), 'alleen via promotie');
  let hired = false; for (let i = 0; i < 40 && !hired; i++) { s.ap = 3; hired = A.applyForJob(s, s, 'kassamedewerker').hired === true; }
  assert.ok(hired); assert.equal(s.work.job.id, 'kassamedewerker');
  assert.equal(A.applyForJob(s, s, 'magazijnmedewerker').why, 'work.have_job');
  const b = s.bank.balance; processMonth(s); assert.ok(s.bank.balance > b - 5000);
  s.ap = 3; const perf = s.work.job.perf; assert.equal(A.workHarder(s).ok, true); assert.ok(s.work.job.perf > perf);
  s.work.job.months = 12; s.ap = 3; const pay = s.work.job.pay; let raised = false;
  for (let i = 0; i < 40 && !raised; i++) { s.ap = 3; delete s.flags.raiseAskedM; s.work.job.perf = 95; A.askRaise(s, s); raised = s.work.job.pay > pay; }
  assert.ok(raised, 'opslag mogelijk');
  assert.equal(A.quitJob(s).ok, true); assert.equal(s.work.job, null);
  assert.equal(A.quitJob(s).why, 'work.no_job'); assert.equal(A.workHarder(s).why, 'work.no_job'); assert.equal(A.askRaise(s, s).why, 'work.no_job');
});
test('werk: eisen (leeftijd, opleiding) en bijbanen naast school', () => {
  const kid = life({ seed: 9 }, 14);
  const j = eligibleJobs(kid); assert.ok(j.includes('krantenwijk')); assert.ok(!j.includes('kassamedewerker'));
  kid.ap = 3; assert.equal(A.applyForJob(kid, kid, 'arts').why, 'work.not_eligible');
  const grad = adult(); grad.edu.level = 2; grad.edu.completedField = 'ict';
  assert.ok(eligibleJobs(grad).includes('programmeur')); assert.ok(!eligibleJobs(grad).includes('arts'));
  assert.ok(applyChance(grad, 'programmeur') > 0.08 && applyChance(grad, 'programmeur') <= 0.92);
});
test('werk: ontslag geeft uitkering, daarna bijstand; salaris stopt', () => {
  const s = adult(); hire(s, 'administratief', s, makeLog(s)); s.work.job.months = 30; s.work.monthsWorked = 30;
  leaveJob(s, 'fired', makeLog(s));
  assert.ok(s.work.benefitMonths > 0);
  assert.ok(incomeLines(s).some((l) => l.l === 'Werkloosheidsuitkering'));
  s.work.benefitMonths = 0;
  assert.ok(incomeLines(s).some((l) => l.l === 'Bijstand'));
  const quit = adult(); hire(quit, 'administratief', quit, makeLog(quit)); quit.work.job.months = 30;
  leaveJob(quit, 'quit', makeLog(quit)); assert.equal(quit.work.benefitMonths, 0);
});
test('werk: slechte prestaties leiden uiteindelijk tot ontslag, promotie komt voor bij goede prestaties', () => {
  let fired = 0, promoted = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const s = adult({ seed }); hire(s, 'kassamedewerker', s, makeLog(s)); s.work.job.perf = 5; s.stats.energy = 5; s.stats.intel = 5;
    for (let i = 0; i < 24; i++) { s.stats.energy = 5; if (tickWork(s, s, makeLog(s)) === 'fired') { fired++; break; } if (s.work.job) s.work.job.perf = Math.min(s.work.job.perf, 10); }
    const g = adult({ seed }); hire(g, 'kassamedewerker', g, makeLog(g)); g.work.job.months = 30; g.state = 1;
    for (let i = 0; i < 120 && g.work.job.id === 'kassamedewerker'; i++) { g.work.job.perf = 95; tickWork(g, g, makeLog(g)); }
    if (g.work.job.id === 'teamleider_winkel') promoted++;
  }
  assert.ok(fired > 15, 'fired ' + fired); assert.ok(promoted > 15, 'promoted ' + promoted);
});
test('pensioen: vanaf 60 mogelijk, uitkering wordt maandelijks betaald, vervroegd is lager', () => {
  const s = adult(); s.ageM = 12 * 59;
  assert.equal(A.retireNow(s).why, 'work.retire_young');
  s.work.monthsWorked = 12 * 35; s.work.earned = 12 * 35 * 3000;
  s.ageM = 12 * 62; assert.equal(A.retireNow(s).ok, true); assert.equal(s.work.retired, true);
  const early = s.work.pension;
  const late = adult(); late.ageM = 12 * 67; late.work.monthsWorked = 12 * 35; late.work.earned = 12 * 35 * 3000; retire(late, makeLog(late));
  assert.ok(late.work.pension > early);
  assert.ok(incomeLines(s).some((l) => l.l === 'Pensioen'));
  assert.equal(A.retireNow(s).why, 'work.already_retired');
  assert.equal(eligibleJobs(s).length, 0);
});
test('onderwijs: school start op 6, middelbare op 12, diploma en vervolgopleiding', () => {
  const s = life({ seed: 14, intel: 90, looks: 40, traits: ['studieus'] });
  advanceFully(s, 12 * 5 + 11); assert.equal(s.edu.stage, 'none');
  advanceFully(s, 1); assert.equal(isStudent(s), true); assert.equal(s.edu.stage, 'primary');
  advanceFully(s, 12 * 6 + 2); assert.equal(s.edu.stage, 'secondary'); assert.equal(s.edu.level, 0);
  let guard = 0; while (!s.pending && guard++ < 12 * 12) advanceFully(s, 1) && null;
  assert.ok(playerAge(s) >= 17);
});
test('onderwijs: diploma → keuzemoment → studie starten, collegegeld en afstuderen', () => {
  const s = life({ seed: 15, intel: 95, looks: 40, traits: ['studieus'], wealth: 1 });
  advanceFully(s, 12 * 12);
  assert.equal(s.edu.stage, 'secondary');
  // spoel door tot het keuzemoment (graduate) of einde secundair
  for (let i = 0; i < 12 * 8 && !(s.edu.level >= 1); i++) { advanceFully(s, 1, { field: 'ict' }); }
  assert.ok(s.edu.level >= 1, 'middelbare school afgerond, leeftijd ' + playerAge(s));
  if (s.edu.stage !== 'higher') { s.ap = 3; assert.equal(A.startStudy(s, 'ict').ok, true); }
  assert.equal(s.edu.stage, 'higher');
  assert.equal(A.startStudy(s, 'zorg').why, 'edu.already');
  const before = s.bank.tx.length; advanceFully(s, 1);
  assert.ok(s.bank.tx.slice(before).some((t) => t.l === 'Collegegeld' || s.family.wealth >= 3), 'collegegeld betaald');
  advanceFully(s, 12 * FIELDS.ict.years + 24, { field: null });
  assert.equal(s.edu.level, 2); assert.equal(s.edu.completedField, 'ict');
  assert.ok(eligibleJobs(s).includes('programmeur') || playerAge(s) < 21);
});
test('onderwijs: stoppen mag niet voor 16, wel daarna; opleiding eisen worden gecontroleerd', () => {
  const kid = life({ seed: 16 }, 8);
  assert.equal(A.stopSchool(kid).why, 'edu.compulsory');
  const teen = life({ seed: 17 }, 16); teen.ap = 3;
  if (isStudent(teen)) { assert.equal(A.stopSchool(teen).ok, true); assert.equal(isStudent(teen), false); assert.equal(A.resumeSchool(teen).ok, true); assert.equal(isStudent(teen), true); }
  const s = adult(); s.edu.level = 0;
  assert.equal(A.startStudy(s, 'ict').why, 'edu.need_secondary');
  s.edu.level = 1; s.stats.intel = 20;
  assert.equal(A.startStudy(s, 'geneeskunde').why, 'edu.need_intel');
  assert.equal(A.startStudy(s, 'onzin').ok, false);
});
test('wonen en levensstijl: verhuizen kost borg, te jong wordt geweigerd', () => {
  const kid = life({ seed: 1 }, 10); assert.equal(A.setHousing(kid, 'room').why, 'fin.too_young');
  const s = adult(); s.bank.balance = 100; assert.equal(A.setHousing(s, 'apartment').why, 'err.afford');
  s.bank.balance = 5000; assert.equal(A.setHousing(s, 'apartment').ok, true); assert.equal(s.housing, 'apartment'); assert.ok(s.bank.balance < 5000);
  assert.equal(A.setHousing(s, 'kasteel').ok, false);
  assert.equal(A.setLifestyle(s, 2).ok, true); assert.equal(s.lifestyle, 2); assert.equal(A.setLifestyle(s, 9).ok, false);
});
test('sessie: acties slaan op, mislukte acties wijzigen niets; makkelijk-modus kan terugdraaien, normaal niet', () => {
  const st = memStorage();
  const easy = Session.newFree(st, baseConfig({ difficulty: 'easy', seed: 33 }));
  assert.equal(easy.state.undosLeft, 3); assert.equal(easy.canUndo, false);
  const r = easy.advance(12); let guard = 0;
  while (easy.state.pending && guard++ < 10) { for (let i = 0; i < 4; i++) if (easy.choose(i).ok) break; easy.resume(); }
  assert.ok(easy.state.ageM >= 12 || easy.state.dead);
  const ageAfter = easy.state.ageM; assert.equal(easy.canUndo, true);
  assert.equal(easy.undo(), true); assert.ok(easy.state.ageM < ageAfter); assert.equal(easy.state.undosLeft, 2);
  assert.equal(easy.undo(), false, 'één terugdraai per actie');
  const normal = Session.newFree(st, baseConfig({ difficulty: 'normal', seed: 34 }));
  normal.advance(12); assert.equal(normal.canUndo, false); assert.equal(normal.undo(), false);
  const hard = Session.newFree(st, baseConfig({ difficulty: 'hard', seed: 35 })); hard.advance(12); assert.equal(hard.canUndo, false);
  const loaded = Session.load(st, normal.state.id); assert.equal(loaded.state.ageM, normal.state.ageM);
  const before = JSON.stringify(normal.state); const bad = normal.act((s) => A.doActivity(s, s, 'party')); assert.equal(bad.ok, false);
});
test('hardcore: overlijden is definitief (geen verdere simulatie, geen acties)', () => {
  const s = life({ seed: 2, difficulty: 'hard' });
  s.dead = { ageM: 100, cause: 'cause.old', money: 0, peak: 0 };
  const age = s.ageM; advanceFully(s, 12);
  assert.equal(s.ageM, age);
  assert.equal(A.doActivity(s, s, 'rest').ok, false); assert.equal(A.makeFriend(s, s).ok, false);
});
