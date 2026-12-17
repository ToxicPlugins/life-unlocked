// Verbindt simulatie en opslag: bijhouden van de huidige save, autosave, terugdraaien (makkelijk) en profielstatistieken.
import { advance, run } from '../sim/engine.js';
import { snapshotNumbers, diffNumbers, resolveChoice, chooseGraduate, chooseRetire } from '../sim/events.js';
import { createLife, createRandomLife } from '../sim/state.js';
import { deepClone } from '../core/util.js';
import { isStudent } from '../sim/education.js';
import { playerAge } from '../sim/people.js';
import { JOBS } from '../data/jobs.js';

export class Session {
  constructor(storage, state) {
    this.storage = storage;
    this.state = state;
    this.undoSnap = null;
    this.saveError = null;
    this.lastCounters = { months: state.counters.months, events: state.counters.events };
  }

  static newFree(storage, config, mode = 'free') {
    const s = new Session(storage, createLife(config, mode));
    s.persist();
    return s;
  }
  static newRandom(storage, difficulty, seed) {
    const s = new Session(storage, createRandomLife(difficulty, seed));
    s.persist();
    return s;
  }
  static load(storage, id) {
    return new Session(storage, storage.loadGame(id));
  }

  get canUndo() {
    return this.state.difficulty === 'easy' && this.state.undosLeft > 0 && !!this.undoSnap;
  }

  persist() {
    try {
      this.saveError = null;
      this.storage.saveGame(this.state);
      this.updateProfile();
    } catch (e) {
      this.saveError = e;
    }
  }

  updateProfile() {
    const s = this.state;
    const p = this.storage.getProfile();
    const dm = s.counters.months - this.lastCounters.months;
    const de = s.counters.events - this.lastCounters.events;
    if (dm > 0 || de > 0) {
      p.months += Math.max(0, dm);
      p.events += Math.max(0, de);
      this.lastCounters = { months: s.counters.months, events: s.counters.events };
    }
    p.richest = Math.max(p.richest, Math.round(s.peakMoney));
    p.oldest = Math.max(p.oldest, playerAge(s));
    if (s.dead && !s.flags.profileCounted) {
      s.flags.profileCounted = true;
      p.deaths += 1;
      const c = s.dead.cause;
      p.causes[c] = (p.causes[c] || 0) + 1;
    }
    if (s.work.job && JOBS[s.work.job.id] && JOBS[s.work.job.id].pay > (JOBS[p.bestJob]?.pay || 0)) p.bestJob = s.work.job.id;
    if (!s.flags.livesCounted) {
      s.flags.livesCounted = true;
      p.lives += 1;
    }
    try {
      this.storage.setProfile(p);
    } catch {
      /* statistieken zijn niet kritiek */
    }
  }

  snapshot() {
    if (this.state.difficulty === 'easy') this.undoSnap = JSON.stringify(this.state);
  }

  undo() {
    if (!this.canUndo) return false;
    const left = this.state.undosLeft - 1;
    const restored = JSON.parse(this.undoSnap);
    restored.undosLeft = left;
    this.state = restored;
    this.undoSnap = null;
    this.persist();
    return true;
  }

  // Voert een actie uit op de state. Maakt een snapshot (makkelijk), slaat op bij succes.
  act(fn) {
    const prev = this.undoSnap;
    this.snapshot();
    const before = snapshotNumbers(this.state);
    const res = fn(this.state);
    if (!res || !res.ok) {
      this.undoSnap = prev;
      return res;
    }
    res.deltas = diffNumbers(before, snapshotNumbers(this.state));
    this.persist();
    return res;
  }

  advance(months) {
    this.snapshot();
    const before = snapshotNumbers(this.state);
    const logLen = this.state.log.length;
    const logLast = this.state.log[this.state.log.length - 1];
    advance(this.state, this.state, months);
    return this._summary(before, logLen, logLast);
  }

  resume() {
    this.snapshot();
    const before = snapshotNumbers(this.state);
    const logLen = this.state.log.length;
    const logLast = this.state.log[this.state.log.length - 1];
    run(this.state, this.state);
    return this._summary(before, logLen, logLast);
  }

  _summary(before, logLen, logLast) {
    const s = this.state;
    let fresh = s.log.slice(Math.max(0, logLen));
    if (s.log.length <= logLen) fresh = logLast ? s.log.slice(-Math.min(s.log.length, 20)).filter((e) => e.m > (logLast ? logLast.m : -1)) : [];
    this.persist();
    return { deltas: diffNumbers(before, snapshotNumbers(s)), log: fresh, pending: !!s.pending, dead: !!s.dead, remaining: s.remaining };
  }

  choose(idx) {
    this.snapshot();
    const res = resolveChoice(this.state, this.state, idx);
    if (!res.ok) return res;
    this.persist();
    return res;
  }

  graduate(field) {
    this.snapshot();
    const r = chooseGraduate(this.state, this.state, field);
    if (r.ok) this.persist();
    return r;
  }
  retireChoice(yes) {
    this.snapshot();
    const r = chooseRetire(this.state, this.state, yes);
    if (r.ok) this.persist();
    return r;
  }

  saveCopy() {
    const copy = deepClone(this.state);
    return copy;
  }
}
