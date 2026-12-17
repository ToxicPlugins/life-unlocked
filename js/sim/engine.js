import './../i18n/index.js';
import { t } from '../core/i18n.js';
import { rngOf } from '../core/rng.js';
import { clamp } from '../core/util.js';
import { traitMod, WEALTH_GIFT18 } from '../data/traits.js';
import { diffOf } from './difficulty.js';
import { monthlyDeathChance, causeOfDeath } from './mortality.js';
import { alive, ageOf, playerAge, tickPeople, fullName } from './people.js';
import { processMonth, addTx, giftAt18, LIFESTYLE } from './finance.js';
import { tickEducation, isStudent } from './education.js';
import { tickWork, isUnemployed } from './work.js';
import { pickRandomEvent, startEvent, startSys, maybeAmbient } from './events.js';
import { makeLog } from './log.js';

function tickStats(state, rng) {
  const s = state.stats;
  const d = diffOf(state);
  const age = state.ageM / 12;
  const tr = state.char.traits;
  const sport = state.char.talents.includes('sport');
  // Gezondheid
  let hTarget = 90 - Math.max(0, age - 40) * 0.85 + (s.fitness - 50) * 0.15 - (d.neg - 1) * 6;
  if (state.flags.smoker) hTarget -= 8;
  hTarget -= traitMod(tr, 'healthRisk') * 6;
  s.health = clamp(s.health + (hTarget - s.health) * 0.04 + rng.normal(0, 0.35));
  // Conditie
  if (age < 14) s.fitness = Math.min(70, s.fitness + 0.25);
  else s.fitness = clamp(s.fitness - (0.18 + Math.max(0, age - 30) * 0.012 - (sport ? 0.08 : 0)));
  // Uiterlijk en intelligentie
  if (age > 28) s.looks = clamp(s.looks - (0.03 + (age - 28) * 0.0035));
  if (age < 25 && !isStudent(state)) s.intel = clamp(s.intel + 0.03);
  if (age > 65) s.intel = clamp(s.intel - 0.04);
  // Energie: herstelt richting doel; werk en school kosten energie
  const j = state.work.job;
  const eTarget = 42 + s.health * 0.3 + s.fitness * 0.2 - (j && !(j.part) ? 9 : j ? 3 : 0) - (isStudent(state) ? 4 : 0) - traitMod(tr, 'energyDrain') * 4;
  s.energy = clamp(s.energy + (eTarget - s.energy) * 0.55);
  // Geluk
  const fam = alive(state).filter((p) => ['mother', 'father', 'sibling'].includes(p.role) && !p.unborn);
  const famAvg = fam.length ? fam.reduce((a, p) => a + p.rel, 0) / fam.length : 50;
  const partner = alive(state, 'partner')[0];
  const friends = alive(state, 'friend').length;
  let hapT = 50 + traitMod(tr, 'mood') + (famAvg - 50) * 0.12 + (LIFESTYLE[state.lifestyle]?.mood || 0);
  if (partner) hapT += 3 + (partner.rel - 50) * 0.08;
  if (age > 5) hapT += friends ? Math.min(4, friends) : -3;
  if (state.bank.balance < 0) hapT -= 10;
  else if (state.bank.balance > 10000) hapT += 3;
  if (j && j.perf > 60) hapT += 2;
  if (isUnemployed(state)) hapT -= 7;
  if (s.health < 40) hapT -= (40 - s.health) * 0.3;
  if (s.energy < 15) hapT -= 4;
  if (state.work.retired) hapT += 3;
  s.happy = clamp(s.happy + (hapT - s.happy) * 0.08 + rng.normal(0, 0.8));
}

function npcDeaths(state, rng, log) {
  for (const p of state.people) {
    if (!p.alive || p.unborn) continue;
    const age = ageOf(state, p);
    if (age < 0) continue;
    if (rng.chance(monthlyDeathChance(age, 60, 1))) {
      p.alive = false;
      p.diedM = state.ageM;
      p.deathCause = causeOfDeath(rng, age, 60);
      const hit = 4 + p.rel * 0.14;
      state.stats.happy = clamp(state.stats.happy - hit);
      log(t('log.npc_died', { name: fullName(p), role: t('role.' + p.role), age }), 'people');
      if (p.role === 'partner') p.role = 'late_partner';
    }
  }
}

export function die(state, cause) {
  const log = makeLog(state);
  state.dead = { ageM: state.ageM, cause, money: Math.round(state.bank.balance), peak: Math.round(state.peakMoney) };
  state.pending = null;
  state.remaining = 0;
  log(t('log.died', { age: playerAge(state), cause: t(cause) }), 'death');
}

export function tickMonth(state, holder) {
  if (state.dead || state.pending) return;
  const rng = rngOf(holder);
  const log = makeLog(state);
  const d = diffOf(state);
  state.ageM += 1;
  state.counters.months += 1;
  state.ap = d.apMax;
  const age = playerAge(state);
  const birthday = state.ageM % 12 === 0;
  if (birthday) log(t('log.birthday', { age }), 'life');
  if (birthday && age === 18) {
    const gift = giftAt18(state);
    if (gift > 0) {
      addTx(state, gift, t('fin.gift18'), 'family');
      log(t('log.gift18', { amount: gift }), 'family');
    }
    log(t('log.adult'), 'life');
  }
  if (birthday && age === 27 && state.housing === 'parents' && state.work.job && !state.work.job.part) {
    // Ouders vragen je op eigen benen te staan
    state.housing = 'room';
    log(t('log.moved_out'), 'life');
  }
  tickStats(state, rng);
  processMonth(state);
  const grad = tickEducation(state, holder, log);
  tickWork(state, holder, log);
  tickPeople(state, holder, log);
  npcDeaths(state, rng, log);
  // Overlijden speler
  const q = monthlyDeathChance(age, state.stats.health, d.death);
  if (state.stats.health <= 0 || rng.chance(q)) {
    die(state, causeOfDeath(rng, age, state.stats.health));
    return;
  }
  // Systeemkeuzes
  if (grad === 'graduated:secondary') {
    startSys(state, 'sys_graduate');
    return;
  }
  if (!state.work.retired && age >= 67 && !state.flags.retireAsked) {
    startSys(state, 'sys_retire');
    return;
  }
  const ev = pickRandomEvent(state, holder);
  if (ev) startEvent(state, holder, ev);
  else maybeAmbient(state, holder, log);
}

// Simuleert maximaal `months` maanden. Stopt bij een gebeurtenis die een keuze vraagt, of bij overlijden.
export function advance(state, holder, months) {
  if (state.dead) return;
  state.remaining = (state.remaining || 0) + months;
  run(state, holder);
}

export function run(state, holder) {
  while (state.remaining > 0 && !state.dead && !state.pending) {
    tickMonth(state, holder);
    state.remaining -= 1;
  }
  if (state.dead) state.remaining = 0;
}
