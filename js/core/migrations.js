import { SAVE_VERSION } from '../version.js';

// Migratietabel: sleutel = versie waarvan gemigreerd wordt. Elke functie geeft een save van versie (key+1) terug.
// Toevoegen bij een nieuwe SAVE_VERSION: voeg `[oudeVersie]: (s) => { ...; return s; }` toe en verhoog SAVE_VERSION.
export const migrations = {
  // v0 = vroege prototype-structuur (geld als los getal, geen bank-object, geen flags).
  0: (s) => {
    if (typeof s.money === 'number' && !s.bank) {
      s.bank = { balance: s.money, tx: [] };
      delete s.money;
    }
    s.flags = s.flags || {};
    return s;
  },
};

export class SaveVersionError extends Error {}

// Vult ontbrekende velden aan zodat oudere/handmatig aangepaste saves niet crashen.
export function ensureDefaults(s) {
  s.flags = s.flags || {};
  s.seen = s.seen || {};
  s.log = Array.isArray(s.log) ? s.log : [];
  s.people = Array.isArray(s.people) ? s.people : [];
  s.bank = s.bank || { balance: 0, tx: [] };
  s.bank.tx = Array.isArray(s.bank.tx) ? s.bank.tx : [];
  s.counters = s.counters || { events: 0, months: 0 };
  s.undosLeft = typeof s.undosLeft === 'number' ? s.undosLeft : 0;
  s.remaining = s.remaining || 0;
  s.pending = s.pending || null;
  s.dead = s.dead || null;
  s.housing = s.housing || 'parents';
  s.lifestyle = typeof s.lifestyle === 'number' ? s.lifestyle : 1;
  s.ap = typeof s.ap === 'number' ? s.ap : 3;
  s.peakMoney = typeof s.peakMoney === 'number' ? s.peakMoney : s.bank.balance;
  return s;
}

export function migrate(save, target = SAVE_VERSION, table = migrations) {
  if (!save || typeof save !== 'object') throw new SaveVersionError('invalid');
  let v = Number.isInteger(save.v) ? save.v : 0;
  if (v > target) throw new SaveVersionError('newer');
  while (v < target) {
    const fn = table[v];
    if (!fn) throw new SaveVersionError('nomigration:' + v);
    save = fn(save) || save;
    v += 1;
    save.v = v;
  }
  return ensureDefaults(save);
}

// Minimale structuurcontrole van een savegame.
export function validateSave(s) {
  const bad = (why) => ({ ok: false, why });
  if (!s || typeof s !== 'object') return bad('geen object');
  if (typeof s.id !== 'string' || !s.id) return bad('id');
  if (!s.char || typeof s.char.first !== 'string' || typeof s.char.last !== 'string') return bad('char');
  if (!Number.isFinite(s.ageM) || s.ageM < 0 || s.ageM > 12 * 140) return bad('ageM');
  if (!s.stats) return bad('stats');
  for (const k of ['health', 'happy', 'intel', 'looks', 'energy', 'fitness']) {
    if (!Number.isFinite(s.stats[k])) return bad('stats.' + k);
  }
  if (!s.bank || !Number.isFinite(s.bank.balance)) return bad('bank');
  if (!Number.isFinite(s.rng)) return bad('rng');
  if (!s.edu || !s.work) return bad('edu/work');
  if (!['easy', 'normal', 'hard'].includes(s.difficulty)) return bad('difficulty');
  return { ok: true };
}
