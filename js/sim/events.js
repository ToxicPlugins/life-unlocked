import { EVENTS, AMBIENT } from '../data/events.js';
import { FIELDS } from '../data/jobs.js';
import { t, eventText, fill } from '../core/i18n.js';
import { rngOf } from '../core/rng.js';
import { clamp } from '../core/util.js';
import { alive, playerAge, addFriend, addPartner, addSibling, fullName, endPartner } from './people.js';
import { diffOf } from './difficulty.js';
import { canAfford, addTx } from './finance.js';
import { isStudent, enroll, canEnterField } from './education.js';
import { eligibleJobs, hire, leaveJob, retire, applyChance } from './work.js';
import { makeLog } from './log.js';

export const STATS = ['health', 'happy', 'intel', 'looks', 'energy', 'fitness'];
export const calYear = (s) => s.char.birthYear + Math.floor((s.char.birthMonth + s.ageM) / 12);

const aliveBorn = (s, role) => alive(s, role).filter((p) => !p.unborn);

export const NEEDS = {
  mother: (s) => aliveBorn(s, 'mother').length > 0,
  father: (s) => aliveBorn(s, 'father').length > 0,
  sibling: (s) => aliveBorn(s, 'sibling').length > 0,
  friend: (s) => aliveBorn(s, 'friend').length > 0,
  partner: (s) => aliveBorn(s, 'partner').length > 0,
  single: (s) => aliveBorn(s, 'partner').length === 0 && playerAge(s) >= 12,
  job: (s) => !!s.work.job,
  nojob: (s) => !s.work.job && !s.work.retired,
  student: (s) => isStudent(s),
  higher: (s) => s.edu.stage === 'higher',
  notstudent: (s) => !isStudent(s),
};

export function eligibleEvents(state) {
  const age = playerAge(state);
  const year = calYear(state);
  return EVENTS.filter((e) => {
    if (age < e.age[0] || age > e.age[1]) return false;
    if (e.yr && (year < e.yr[0] || year > e.yr[1])) return false;
    const last = state.seen[e.id];
    if (last !== undefined) {
      if (!e.cd) return false;
      if (state.ageM - last < e.cd) return false;
    }
    if (e.needs && !e.needs.every((n) => NEEDS[n](state))) return false;
    if (e.req && !e.req(state)) return false;
    return true;
  });
}

function buildCtx(state, rng) {
  const ctx = { name: state.char.first };
  for (const role of ['mother', 'father', 'sibling', 'friend', 'partner']) {
    const list = aliveBorn(state, role);
    if (list.length) {
      const p = rng.pick(list);
      ctx[role] = p.first;
      ctx[role + 'Id'] = p.id;
    }
  }
  return ctx;
}

export function startEvent(state, holder, ev) {
  const rng = rngOf(holder);
  state.pending = { id: ev.id, ctx: buildCtx(state, rng) };
}

export function pickRandomEvent(state, holder) {
  const rng = rngOf(holder);
  const d = diffOf(state);
  if (state.ageM - state.lastEventM < 2) return null;
  if (!rng.chance(0.2 * d.eventRate)) return null;
  const pool = eligibleEvents(state);
  return rng.weighted(pool, (e) => e.w) || null;
}

export function maybeAmbient(state, holder, log) {
  const rng = rngOf(holder);
  if (!rng.chance(0.14)) return;
  const age = playerAge(state);
  const pool = AMBIENT.filter((a) => age >= a[0] && age <= a[1]);
  if (!pool.length) return;
  const [, , fx, key] = rng.pick(pool);
  applyFx(state, holder, fx, {}, t('log.ambient'));
  log(t(key), 'ambient');
}

export function eventById(id) {
  return EVENTS.find((e) => e.id === id) || null;
}

function personById(state, id) {
  return state.people.find((p) => p.id === id);
}

export function applyFx(state, holder, fx, ctx, label) {
  const d = diffOf(state);
  const rng = rngOf(holder);
  const log = makeLog(state);
  const sc = (v) => (v < 0 ? v * d.neg : v);
  for (const [k, v] of Object.entries(fx)) {
    if (STATS.includes(k)) state.stats[k] = clamp(state.stats[k] + sc(v));
    else if (k === 'money') addTx(state, v < 0 ? v * d.neg : v * d.income, label, 'event');
    else if (k === 'grades') state.edu.grades = clamp(state.edu.grades + sc(v));
    else if (k === 'perf') {
      if (state.work.job) state.work.job.perf = clamp(state.work.job.perf + sc(v));
    } else if (k === 'rel') {
      for (const [who, n] of Object.entries(v)) {
        let targets = [];
        if (who === 'family') targets = alive(state).filter((p) => ['mother', 'father', 'sibling'].includes(p.role));
        else if (who === 'all') targets = alive(state);
        else if (ctx[who + 'Id']) targets = [personById(state, ctx[who + 'Id'])].filter(Boolean);
        for (const p of targets) {
          p.rel = clamp(p.rel + n);
          p.lastM = state.ageM;
        }
      }
    } else if (k === 'friend') {
      const f = addFriend(state, holder);
      ctx.newfriend = f ? f.first : t('someone');
      if (f) log(t('log.new_friend', { name: fullName(f) }), 'people');
    } else if (k === 'date') {
      if (!alive(state, 'partner').length) {
        const p = addPartner(state, holder);
        ctx.newpartner = p.first;
        log(t('log.new_partner', { name: fullName(p) }), 'people');
      } else ctx.newpartner = t('someone');
    } else if (k === 'sib') addSibling(state, holder);
    else if (k === 'lose') {
      const p = ctx[v + 'Id'] && personById(state, ctx[v + 'Id']);
      if (p) {
        p.alive = false;
        p.deathCause = 'cause.old';
        p.diedM = state.ageM;
      }
    } else if (k === 'flag') state.flags[v] = true;
    else if (k === 'hire') {
      const jobs = eligibleJobs(state).filter((id) => !state.work.job);
      if (jobs.length && !state.work.job) {
        const id = rng.weighted(jobs, (j) => applyChance(state, j));
        if (id) hire(state, id, holder, log);
      }
    } else if (k === 'fired') leaveJob(state, 'fired', log);
    else if (k === 'quit') leaveJob(state, 'quit', log);
    else if (k === 'raise') {
      if (state.work.job) state.work.job.pay = Math.round(state.work.job.pay * (1 + v));
    } else if (k === 'housing') state.housing = v;
  }
}

const dropNaN = (x) => (Number.isFinite(x) ? x : 0);

function chooseOutcome(state, holder, choice) {
  const rng = rngOf(holder);
  const outs = choice.o;
  if (outs.length === 1) return 0;
  const d = diffOf(state);
  let shift = d.luck;
  if (choice.skill) {
    if (choice.skill.startsWith('trait:')) shift += state.char.traits.includes(choice.skill.slice(6)) ? 0.12 : 0;
    else shift += dropNaN((state.stats[choice.skill] - 50) / 250);
  }
  const ps = outs.map((o) => o[0]);
  const sum = ps.reduce((a, b) => a + b, 0);
  let p0 = ps[0] / sum;
  const np0 = clamp(p0 + shift, 0.02, 0.98, 0.98);
  const rest = 1 - p0;
  const adj = ps.map((p, i) => (i === 0 ? np0 : rest > 0 ? ((p / sum) / rest) * (1 - np0) : 0));
  let r = rng.next();
  for (let i = 0; i < adj.length; i++) {
    r -= adj[i];
    if (r < 0) return i;
  }
  return adj.length - 1;
}

export function snapshotNumbers(state) {
  return { ...state.stats, money: state.bank.balance };
}
export function diffNumbers(a, b) {
  const out = {};
  for (const k of Object.keys(b)) {
    const dlt = Math.round(b[k]) - Math.round(a[k]);
    if (dlt) out[k] = k === 'money' ? Math.round(b[k] - a[k]) : dlt;
  }
  return out;
}

export function choiceState(state, ev, i) {
  const c = ev.ch[i];
  if (c.cost && !canAfford(state, c.cost)) return { ok: false, why: 'err.afford' };
  return { ok: true };
}

// Verwerkt een keuze van de lopende gebeurtenis. Geeft { ok, result, title, deltas } of { ok:false, why }.
export function resolveChoice(state, holder, idx) {
  const p = state.pending;
  if (!p) return { ok: false, why: 'err.nopending' };
  const ev = eventById(p.id);
  if (!ev) return { ok: false, why: 'err.nopending' };
  const choice = ev.ch[idx];
  if (!choice) return { ok: false, why: 'err.choice' };
  const cs = choiceState(state, ev, idx);
  if (!cs.ok) return cs;
  const txt = eventText(ev.id);
  const title = txt ? fill(txt.t, p.ctx) : ev.id;
  const before = snapshotNumbers(state);
  const log = makeLog(state);
  if (choice.cost) addTx(state, -choice.cost, title, 'event');
  const oi = chooseOutcome(state, holder, choice);
  const ctx = { ...p.ctx };
  applyFx(state, holder, choice.o[oi][1], ctx, title);
  const resultRaw = txt && txt.c[idx] ? txt.c[idx].r[oi] || '' : '';
  const result = fill(resultRaw, ctx);
  log(`${title}: ${result}`, 'event');
  state.seen[ev.id] = state.ageM;
  state.counters.events += 1;
  state.lastEventM = state.ageM;
  state.pending = null;
  return { ok: true, title, result, deltas: diffNumbers(before, snapshotNumbers(state)), outcome: oi };
}

// ---- Systeemkeuzes ----
export function startSys(state, id) {
  state.pending = { id, ctx: { name: state.char.first }, sys: true };
}

export function chooseGraduate(state, holder, field) {
  if (!state.pending || state.pending.id !== 'sys_graduate') return { ok: false, why: 'err.nopending' };
  const log = makeLog(state);
  if (field) {
    const c = canEnterField(state, field);
    if (!c.ok) return c;
    if (work_blocks(state)) leaveJob(state, 'quit', log);
    enroll(state, 'higher', log, field);
  } else {
    log(t('log.no_study'), 'school');
  }
  state.pending = null;
  return { ok: true };
}
const work_blocks = (s) => s.work.job && !s.work.job.part;

export function chooseRetire(state, holder, doRetire) {
  if (!state.pending || state.pending.id !== 'sys_retire') return { ok: false, why: 'err.nopending' };
  const log = makeLog(state);
  state.flags.retireAsked = true;
  if (doRetire) retire(state, log);
  else log(t('log.work_on'), 'work');
  state.pending = null;
  return { ok: true };
}

export { FIELDS };
