import { JOBS } from '../data/jobs.js';
import { traitMod } from '../data/traits.js';
import { clamp } from '../core/util.js';
import { rngOf } from '../core/rng.js';
import { t } from '../core/i18n.js';
import { playerAge } from './people.js';
import { wageFactor, netFromGross, pensionFor } from './finance.js';
import { diffOf } from './difficulty.js';
import { isStudent } from './education.js';

export const jobPay = (state, id) => Math.round(JOBS[id].pay * wageFactor(state));

export function eligibleJobs(state) {
  const age = playerAge(state);
  const e = state.edu;
  const student = isStudent(state);
  return Object.keys(JOBS).filter((id) => {
    const j = JOBS[id];
    if (j.promoOnly) return false;
    if (age < j.minAge || (j.maxAge && age > j.maxAge)) return false;
    if (state.work.retired) return false;
    if (student && !j.part) return false; // naast school alleen bijbanen
    if (!student && j.part && age >= 18 && e.level >= 1 && j.edu <= 0 && false) return false;
    if (j.edu === 1 && e.level < 1) return false;
    if (j.edu === 2 && !(e.level >= 2 && e.completedField === j.field)) return false;
    return true;
  });
}

export function applyChance(state, id) {
  const j = JOBS[id];
  const s = state.stats;
  const w = state.work;
  const d = diffOf(state);
  let p = 0.4 + s.intel / 350 + s.looks / 450 + Math.min(0.15, w.monthsWorked / 600) + traitMod(state.char.traits, 'work') / 100;
  if (j.part) p += 0.15;
  if (j.edu === 2) p += 0.1;
  if (state.edu.level > j.edu) p += 0.05;
  p += d.luck;
  if (!w.job && !j.part) p += 0.05;
  return clamp(p, 0.08, 0.92, 0.92);
}

export function hire(state, id, holder, log) {
  const rng = rngOf(holder);
  const pay = Math.round(jobPay(state, id) * rng.float(0.92, 1.08));
  const w = state.work;
  w.job = { id, months: 0, perf: 55, pay };
  w.benefitMonths = 0;
  w.lowPerfM = 0;
  log(t('log.hired', { job: t('job.' + id), pay: Math.round(pay) }), 'work');
}

export function leaveJob(state, reason, log) {
  const w = state.work;
  if (!w.job) return;
  w.lastNet = netFromGross(w.job.pay);
  w.history.push({ id: w.job.id, months: w.job.months });
  if (w.history.length > 40) w.history.shift();
  const had = w.job;
  w.job = null;
  if (reason === 'fired') {
    w.benefitMonths = had.months >= 12 ? Math.min(10, Math.floor(had.months / 3) + 3) : 0;
    w.quitVoluntarily = false;
    log(t('log.fired', { job: t('job.' + had.id) }), 'work');
    state.stats.happy = clamp(state.stats.happy - 12);
  } else if (reason === 'quit') {
    w.benefitMonths = 0;
    w.quitVoluntarily = true;
    log(t('log.quit', { job: t('job.' + had.id) }), 'work');
  }
}

export function retire(state, log) {
  const w = state.work;
  if (w.retired) return false;
  const age = playerAge(state);
  if (w.job) leaveJob(state, 'retire', log);
  w.retired = true;
  w.pension = pensionFor(state, age);
  state.housing = state.housing === 'house' ? 'house' : state.housing;
  log(t('log.retired', { pension: w.pension }), 'work');
  state.stats.happy = clamp(state.stats.happy + 5);
  return true;
}

// Maandelijkse werkverwerking.
export function tickWork(state, holder, log) {
  const w = state.work;
  const rng = rngOf(holder);
  const age = playerAge(state);
  if (w.job) {
    const j = w.job;
    j.months += 1;
    w.monthsWorked += 1;
    w.earned += j.pay;
    const s = state.stats;
    const target = 35 + s.intel * 0.2 + s.energy * 0.25 + s.health * 0.1 + traitMod(state.char.traits, 'work') + (state.flags.workBoost || 0);
    j.perf = clamp(j.perf + (target - j.perf) * 0.1 + rng.normal(0, 1.5));
    if (state.flags.workBoost) state.flags.workBoost = Math.max(0, state.flags.workBoost - 3);
    j.perf < 25 ? (w.lowPerfM += 1) : (w.lowPerfM = 0);
    if (w.lowPerfM >= 3 && rng.chance(0.3)) {
      leaveJob(state, 'fired', log);
      return 'fired';
    }
    // jaarlijkse indexering
    if (j.months % 12 === 0 && j.perf >= 40) {
      j.pay = Math.round(j.pay * 1.02);
      log(t('log.raise_auto', { pct: 2 }), 'work');
    }
    // promotie
    const def = JOBS[j.id];
    if (def.next && j.months >= 24 && j.perf >= 65 && rng.chance(0.03 + traitMod(state.char.traits, 'promo'))) {
      const next = JOBS[def.next];
      if (age >= next.minAge - 3) {
        j.id = def.next;
        j.pay = Math.max(Math.round(j.pay * 1.15), jobPay(state, def.next));
        j.months = 0;
        log(t('log.promoted', { job: t('job.' + j.id) }), 'work');
        state.stats.happy = clamp(state.stats.happy + 6);
      }
    }
  } else if (!w.retired) {
    if (w.benefitMonths > 0) w.benefitMonths -= 1;
  }
  if (!w.retired && age >= 70) retire(state, log);
  return null;
}

export const isUnemployed = (s) => {
  const age = playerAge(s);
  return !s.work.job && !s.work.retired && age >= 18 && age < 67 && !isStudent(s);
};
