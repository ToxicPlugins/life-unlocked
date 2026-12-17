// Speleracties (activiteiten, relaties, werk, onderwijs, financiën). Alle functies geven { ok, msg?, why? } terug.
// `why` is altijd een vertaalsleutel. Acties wijzigen de state direct; autosave doet de aanroeper (session.js).
import { t } from '../core/i18n.js';
import { rngOf } from '../core/rng.js';
import { clamp } from '../core/util.js';
import { traitMod } from '../data/traits.js';
import { JOBS, FIELDS } from '../data/jobs.js';
import { alive, byId, playerAge, addFriend, addPartner, fullName, endPartner, ageOf } from './people.js';
import { addTx, spend, canAfford, price, HOUSING, LIFESTYLE } from './finance.js';
import { diffOf } from './difficulty.js';
import { isStudent, enroll, canEnterField, dropOut } from './education.js';
import { eligibleJobs, applyChance, hire, leaveJob, retire, jobPay, isUnemployed } from './work.js';
import { makeLog } from './log.js';

const fail = (why, extra = {}) => ({ ok: false, why, ...extra });
const useAp = (state, n = 1) => {
  if (state.dead) return false;
  if (state.pending) return false;
  if (state.ap < n) return false;
  state.ap -= n;
  return true;
};
const gate = (state) => {
  if (state.dead) return fail('err.dead');
  if (state.pending) return fail('err.pending');
  return null;
};

// ---------- Activiteiten ----------
export const ACTIVITIES = {
  sport: { minAge: 3, energy: 12, icon: 'run' },
  study: { minAge: 6, energy: 10, icon: 'book', needs: 'student' },
  read: { minAge: 6, energy: 5, icon: 'book' },
  hobby: { minAge: 5, energy: 6, icon: 'palette' },
  meditate: { minAge: 12, energy: 0, icon: 'leaf' },
  party: { minAge: 16, energy: 10, icon: 'music', cost: 30 },
  doctor: { minAge: 0, energy: 0, icon: 'heart', cost: 60 },
  rest: { minAge: 0, energy: 0, icon: 'moon' },
};

export function activityAvailable(state, id) {
  const a = ACTIVITIES[id];
  const age = playerAge(state);
  if (age < a.minAge) return { ok: false, why: 'act.too_young' };
  if (a.needs === 'student' && !isStudent(state)) return { ok: false, why: 'act.need_student' };
  if (state.ap < 1) return { ok: false, why: 'err.no_ap' };
  if (a.energy && state.stats.energy < a.energy) return { ok: false, why: 'err.tired' };
  const cost = activityCost(state, id);
  if (cost && !canAfford(state, cost)) return { ok: false, why: 'err.afford' };
  return { ok: true };
}

export function activityCost(state, id) {
  const a = ACTIVITIES[id];
  if (!a.cost) return 0;
  if (id === 'doctor' && state.work.job) return 0; // verzekerd
  if (id === 'doctor' && playerAge(state) < 18) return 0;
  return Math.round(a.cost * price(state));
}

export function doActivity(state, holder, id) {
  const g = gate(state);
  if (g) return g;
  const a = ACTIVITIES[id];
  if (!a) return fail('err.unknown');
  const av = activityAvailable(state, id);
  if (!av.ok) return av;
  const rng = rngOf(holder);
  const s = state.stats;
  const log = makeLog(state);
  const tr = state.char.traits;
  useAp(state);
  s.energy = clamp(s.energy - a.energy);
  const cost = activityCost(state, id);
  if (cost) spend(state, cost, t('act.' + id), 'activity');
  let msg = t('act.' + id + '.done');
  switch (id) {
    case 'sport': {
      const gain = rng.float(3, 6) + (state.char.talents.includes('sport') ? 1.5 : 0);
      s.fitness = clamp(s.fitness + gain);
      s.health = clamp(s.health + 1);
      s.happy = clamp(s.happy + 2);
      if (rng.chance(0.04 + Math.max(0, traitMod(tr, 'healthRisk')) * 0.04)) {
        s.health = clamp(s.health - rng.int(4, 9) * diffOf(state).neg);
        msg = t('act.sport.injury');
      }
      break;
    }
    case 'study':
      state.flags.studyBoost = Math.min(25, (state.flags.studyBoost || 0) + 12);
      s.intel = clamp(s.intel + 0.3);
      s.happy = clamp(s.happy - 1);
      break;
    case 'read':
      s.intel = clamp(s.intel + rng.float(0.6, 1.4));
      s.happy = clamp(s.happy + 1);
      break;
    case 'hobby': {
      const tal = ['muziek', 'kunst', 'koken', 'humor'].some((x) => state.char.talents.includes(x));
      s.happy = clamp(s.happy + (tal ? 7 : 4));
      s.intel = clamp(s.intel + 0.2);
      if (tal && rng.chance(0.05)) {
        addTx(state, 50 * price(state), t('act.hobby.income'), 'activity');
        msg = t('act.hobby.sale');
      }
      break;
    }
    case 'meditate':
      s.happy = clamp(s.happy + 3);
      s.energy = clamp(s.energy + 6);
      s.health = clamp(s.health + 0.5);
      break;
    case 'party':
      s.happy = clamp(s.happy + 6);
      s.health = clamp(s.health - 1);
      if (rng.chance(0.15 + traitMod(tr, 'social') * 0.3)) {
        const f = addFriend(state, holder);
        if (f) {
          log(t('log.new_friend', { name: fullName(f) }), 'people');
          msg = t('act.party.friend', { name: f.first });
        }
      }
      break;
    case 'doctor':
      s.health = clamp(s.health + (s.health < 80 ? rng.float(4, 8) : 1));
      break;
    case 'rest':
      s.energy = clamp(s.energy + 25);
      s.happy = clamp(s.happy + 1);
      break;
  }
  return { ok: true, msg };
}

// ---------- Relaties ----------
export const GIFTS = [10, 50, 250];

export function canInteract(state, p) {
  const age = playerAge(state);
  if (!p || !p.alive || p.unborn) return false;
  if (p.role === 'friend' && age < 3) return false;
  return true;
}

export function interact(state, holder, pid, kind, tier = 0) {
  const g = gate(state);
  if (g) return g;
  const p = byId(state, pid);
  if (!canInteract(state, p)) return fail('err.person');
  if (state.ap < 1) return fail('err.no_ap');
  const rng = rngOf(holder);
  const s = state.stats;
  const age = playerAge(state);
  const pAge = ageOf(state, p);
  const social = 1 + traitMod(state.char.traits, 'social');
  const nice = p.traits.includes('vriendelijk') ? 1.3 : p.traits.includes('humeurig') ? 0.8 : 1;
  const log = makeLog(state);
  let msg;
  if (kind === 'talk') {
    useAp(state);
    p.rel = clamp(p.rel + rng.float(2, 6) * social * nice);
    s.happy = clamp(s.happy + 1.5);
    msg = t('rel.talk.done', { name: p.first });
  } else if (kind === 'time') {
    if (s.energy < 6) return fail('err.tired');
    const cost = p.role === 'friend' || p.role === 'partner' ? Math.round(rng.int(10, 30) * price(state)) : 0;
    if (cost && age >= 6 && !canAfford(state, cost)) return fail('err.afford');
    useAp(state);
    if (cost && age >= 6) spend(state, cost, t('rel.time.cost', { name: p.first }), 'social');
    p.rel = clamp(p.rel + rng.float(5, 10) * social * nice);
    s.energy = clamp(s.energy - 6);
    s.happy = clamp(s.happy + rng.float(3, 5));
    msg = t('rel.time.done', { name: p.first });
  } else if (kind === 'fight') {
    useAp(state);
    const loss = rng.float(8, 18);
    p.rel = clamp(p.rel - loss);
    s.happy = clamp(s.happy - 2 * diffOf(state).neg);
    msg = t('rel.fight.done', { name: p.first });
    if (p.role === 'friend' && p.rel < 8) {
      p.alive = false;
      p.left = true;
      msg = t('rel.fight.end', { name: p.first });
      log(msg, 'people');
    } else if (p.role === 'partner' && p.rel < 8) {
      endPartner(state, p, log);
      msg = t('rel.fight.breakup', { name: p.first });
    }
  } else if (kind === 'gift') {
    if (age < 6) return fail('err.too_young');
    const amt = Math.round(GIFTS[tier] * price(state));
    if (!canAfford(state, amt)) return fail('err.afford');
    useAp(state);
    spend(state, amt, t('rel.gift.label', { name: p.first }), 'social');
    p.rel = clamp(p.rel + (3 + tier * 5) * rng.float(0.8, 1.4) * nice);
    s.happy = clamp(s.happy + 1 + tier);
    msg = t('rel.gift.done', { name: p.first });
  } else return fail('err.unknown');
  p.lastM = state.ageM;
  return { ok: true, msg };
}

export function makeFriend(state, holder) {
  const g = gate(state);
  if (g) return g;
  const age = playerAge(state);
  if (age < 4) return fail('err.too_young');
  if (state.ap < 1) return fail('err.no_ap');
  if (alive(state, 'friend').length >= 12) return fail('rel.max_friends');
  const rng = rngOf(holder);
  useAp(state);
  const chance = 0.45 + traitMod(state.char.traits, 'social') + (state.stats.looks - 50) / 400 + diffOf(state).luck;
  if (rng.chance(chance)) {
    const f = addFriend(state, holder);
    makeLog(state)(t('log.new_friend', { name: fullName(f) }), 'people');
    state.stats.happy = clamp(state.stats.happy + 3);
    return { ok: true, msg: t('rel.friend.ok', { name: f.first }) };
  }
  return { ok: true, msg: t('rel.friend.none') };
}

export function findDate(state, holder) {
  const g = gate(state);
  if (g) return g;
  const age = playerAge(state);
  if (age < 14) return fail('err.too_young');
  if (state.ap < 1) return fail('err.no_ap');
  if (alive(state, 'partner').length) return fail('rel.has_partner');
  const rng = rngOf(holder);
  useAp(state);
  const chance = 0.35 + (state.stats.looks - 50) / 200 + traitMod(state.char.traits, 'social') * 0.6 + diffOf(state).luck;
  if (rng.chance(chance)) {
    const p = addPartner(state, holder);
    makeLog(state)(t('log.new_partner', { name: fullName(p) }), 'people');
    state.stats.happy = clamp(state.stats.happy + 6);
    return { ok: true, msg: t('rel.date.ok', { name: p.first }) };
  }
  state.stats.happy = clamp(state.stats.happy - 1);
  return { ok: true, msg: t('rel.date.none') };
}

export function propose(state, holder, pid) {
  const g = gate(state);
  if (g) return g;
  const p = byId(state, pid);
  if (!p || p.role !== 'partner' || p.status !== 'dating') return fail('err.person');
  if (playerAge(state) < 18) return fail('err.too_young');
  if (p.rel < 70) return fail('rel.not_ready');
  if (state.ap < 1) return fail('err.no_ap');
  const cost = Math.round(1000 * price(state));
  if (!canAfford(state, cost)) return fail('err.afford');
  const rng = rngOf(holder);
  useAp(state);
  if (rng.chance(clamp(p.rel / 100, 0.3, 0.95, 0.95))) {
    spend(state, cost, t('rel.wedding'), 'social');
    p.status = 'married';
    p.rel = clamp(p.rel + 10);
    state.stats.happy = clamp(state.stats.happy + 12);
    makeLog(state)(t('log.married', { name: p.first }), 'people');
    return { ok: true, msg: t('rel.propose.yes', { name: p.first }) };
  }
  p.rel = clamp(p.rel - 15);
  state.stats.happy = clamp(state.stats.happy - 6);
  return { ok: true, msg: t('rel.propose.no', { name: p.first }) };
}

export function breakUp(state, holder, pid) {
  const g = gate(state);
  if (g) return g;
  const p = byId(state, pid);
  if (!p || p.role !== 'partner') return fail('err.person');
  const log = makeLog(state);
  endPartner(state, p, log);
  state.stats.happy = clamp(state.stats.happy - 6 * diffOf(state).neg);
  return { ok: true, msg: t('rel.breakup.done', { name: p.first }) };
}

// ---------- Werk ----------
export function jobStatus(state, id) {
  const j = JOBS[id];
  const w = state.work;
  if (w.job && !w.job.part && !j.part) return { ok: false, why: 'work.have_job' };
  if (state.ap < 1) return { ok: false, why: 'err.no_ap' };
  return { ok: true };
}

export function applyForJob(state, holder, id) {
  const g = gate(state);
  if (g) return g;
  if (!eligibleJobs(state).includes(id)) return fail('work.not_eligible');
  const st = jobStatus(state, id);
  if (!st.ok) return st;
  const j = JOBS[id];
  const rng = rngOf(holder);
  useAp(state);
  const p = applyChance(state, id);
  const log = makeLog(state);
  if (rng.chance(p)) {
    if (state.work.job) leaveJob(state, 'quit', log);
    hire(state, id, holder, log);
    state.stats.happy = clamp(state.stats.happy + 5);
    return { ok: true, hired: true, msg: t('work.hired', { job: t('job.' + id) }) };
  }
  state.stats.happy = clamp(state.stats.happy - 2 * diffOf(state).neg);
  return { ok: true, hired: false, msg: t('work.rejected', { job: t('job.' + id) }) };
}

export function workHarder(state) {
  const g = gate(state);
  if (g) return g;
  if (!state.work.job) return fail('work.no_job');
  if (state.ap < 1) return fail('err.no_ap');
  if (state.stats.energy < 12) return fail('err.tired');
  useAp(state);
  state.stats.energy = clamp(state.stats.energy - 12);
  state.work.job.perf = clamp(state.work.job.perf + 4);
  state.flags.workBoost = Math.min(20, (state.flags.workBoost || 0) + 8);
  return { ok: true, msg: t('work.harder.done') };
}

export function askRaise(state, holder) {
  const g = gate(state);
  if (g) return g;
  const w = state.work;
  if (!w.job) return fail('work.no_job');
  if (state.ap < 1) return fail('err.no_ap');
  if (w.job.months < 6) return fail('work.raise_early');
  if (state.flags.raiseAskedM !== undefined && state.ageM - state.flags.raiseAskedM < 12) return fail('work.raise_recent');
  const rng = rngOf(holder);
  useAp(state);
  state.flags.raiseAskedM = state.ageM;
  if (rng.chance(clamp(w.job.perf / 160, 0.05, 0.6, 0.6) + diffOf(state).luck)) {
    const pct = rng.float(0.05, 0.1);
    w.job.pay = Math.round(w.job.pay * (1 + pct));
    state.stats.happy = clamp(state.stats.happy + 5);
    return { ok: true, msg: t('work.raise.yes', { pct: Math.round(pct * 100) }) };
  }
  state.stats.happy = clamp(state.stats.happy - 3);
  return { ok: true, msg: t('work.raise.no') };
}

export function quitJob(state) {
  const g = gate(state);
  if (g) return g;
  if (!state.work.job) return fail('work.no_job');
  leaveJob(state, 'quit', makeLog(state));
  return { ok: true, msg: t('work.quit.done') };
}

export function retireNow(state) {
  const g = gate(state);
  if (g) return g;
  if (playerAge(state) < 60) return fail('work.retire_young');
  if (state.work.retired) return fail('work.already_retired');
  retire(state, makeLog(state));
  return { ok: true, msg: t('work.retire.done') };
}

// ---------- Onderwijs ----------
export function startStudy(state, field) {
  const g = gate(state);
  if (g) return g;
  if (isStudent(state)) return fail('edu.already');
  if (state.work.retired) return fail('edu.retired');
  if (playerAge(state) > 55) return fail('edu.too_old');
  const c = canEnterField(state, field);
  if (!c.ok) return c;
  if (state.work.job && !state.work.job.part) return fail('edu.quit_first');
  enroll(state, 'higher', makeLog(state), field);
  return { ok: true, msg: t('edu.started', { field: t('field.' + field) }) };
}

export function stopSchool(state) {
  const g = gate(state);
  if (g) return g;
  if (!isStudent(state)) return fail('edu.not_enrolled');
  if (playerAge(state) < 16) return fail('edu.compulsory');
  dropOut(state, makeLog(state));
  return { ok: true, msg: t('edu.stopped') };
}

export function resumeSchool(state) {
  const g = gate(state);
  if (g) return g;
  const e = state.edu;
  if (isStudent(state) || !e.dropped) return fail('edu.cannot_resume');
  const log = makeLog(state);
  e.dropped = false;
  const stage = e.level >= 1 ? 'higher' : e.level === 0 ? 'secondary' : 'primary';
  if (stage === 'higher') return fail('edu.cannot_resume');
  enroll(state, stage, log);
  return { ok: true, msg: t('edu.resumed') };
}

// ---------- Financiën ----------
export function setHousing(state, h) {
  const g = gate(state);
  if (g) return g;
  const def = HOUSING[h];
  if (!def) return fail('err.unknown');
  if (playerAge(state) < def.minAge) return fail('fin.too_young');
  if (h === state.housing) return { ok: true, msg: t('fin.same') };
  if (h !== 'parents') {
    const deposit = Math.round(def.rent * price(state) * 1.5);
    if (!canAfford(state, deposit)) return fail('err.afford');
    spend(state, deposit, t('fin.deposit'), 'housing');
  }
  state.housing = h;
  makeLog(state)(t('log.moved', { h: t('housing.' + h) }), 'life');
  return { ok: true, msg: t('fin.moved', { h: t('housing.' + h) }) };
}

export function setLifestyle(state, n) {
  const g = gate(state);
  if (g) return g;
  if (!LIFESTYLE[n]) return fail('err.unknown');
  state.lifestyle = n;
  return { ok: true, msg: t('fin.lifestyle_set') };
}
