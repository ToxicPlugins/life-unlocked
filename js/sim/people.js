import { COUNTRIES, countryById } from '../data/countries.js';
import { randomFirst, randomLast } from '../data/names.js';
import { TRAIT_IDS } from '../data/traits.js';
import { uid, clamp } from '../core/util.js';
import { rngOf } from '../core/rng.js';
import { t } from '../core/i18n.js';

export const ageOf = (state, p) => Math.floor((state.ageM - p.bM) / 12);
export const playerAge = (state) => Math.floor(state.ageM / 12);
export const alive = (state, role) => state.people.filter((p) => p.alive && (!role || p.role === role));
export const byId = (state, id) => state.people.find((p) => p.id === id);

function makePerson(state, rng, { role, gender, age, last, rel }) {
  const grp = countryById(state.char.country).grp;
  const g = gender || rng.pick(['m', 'f']);
  const traits = rng.shuffle(TRAIT_IDS).slice(0, 2);
  return {
    id: uid(rng),
    role,
    gender: g,
    first: randomFirst(rng, grp, g),
    last: last || randomLast(rng, grp),
    // bM = geboortemaand t.o.v. de geboorte van de speler (negatief = ouder)
    bM: state.ageM - Math.round(age * 12 + rng.int(0, 11)),
    traits,
    rel: Math.round(rel ?? rng.int(40, 80)),
    alive: true,
    sinceM: state.ageM,
    lastM: state.ageM,
    status: role === 'partner' ? 'dating' : undefined,
  };
}

export const fullName = (p) => `${p.first} ${p.last}`;

export function generateFamily(state, rngHolder) {
  const rng = rngOf(rngHolder);
  const last = state.char.last;
  const momAge = rng.int(21, 40);
  const dadAge = momAge + rng.int(-4, 7);
  state.people.push(makePerson(state, rng, { role: 'mother', gender: 'f', age: momAge, last, rel: rng.int(60, 90) }));
  state.people.push(makePerson(state, rng, { role: 'father', gender: 'm', age: Math.max(19, dadAge), last, rel: rng.int(50, 85) }));
  const sibs = rng.weighted([0, 1, 2, 3], (n) => [0.3, 0.4, 0.22, 0.08][n]);
  for (let i = 0; i < sibs; i++) {
    const older = rng.chance(0.6);
    const age = older ? Math.min(momAge - 17, rng.int(1, 8)) : 0;
    if (older && age < 1) continue;
    const sib = makePerson(state, rng, { role: 'sibling', age: older ? age : 0, last, rel: rng.int(35, 80) });
    if (!older) sib.bM = state.ageM + rng.int(12, 48); // jonger broertje/zusje wordt later geboren
    sib.unborn = !older;
    state.people.push(sib);
  }
}

export function addFriend(state, rngHolder, opts = {}) {
  const rng = rngOf(rngHolder);
  const age = playerAge(state);
  if (alive(state, 'friend').length >= 12) return null;
  const fa = Math.max(3, age + rng.int(-2, 3));
  const p = makePerson(state, rng, { role: 'friend', age: fa, rel: opts.rel ?? rng.int(25, 55) });
  state.people.push(p);
  return p;
}

export function addPartner(state, rngHolder, opts = {}) {
  const rng = rngOf(rngHolder);
  const age = playerAge(state);
  const pa = Math.max(16, age + rng.int(-4, 5));
  const p = makePerson(state, rng, { role: 'partner', age: pa, rel: opts.rel ?? rng.int(40, 65) });
  state.people.push(p);
  return p;
}

export function addSibling(state, rngHolder) {
  const rng = rngOf(rngHolder);
  const mom = alive(state, 'mother')[0];
  const p = makePerson(state, rng, { role: 'sibling', age: 0, last: state.char.last, rel: rng.int(45, 75) });
  p.bM = state.ageM;
  if (mom) p.last = mom.last;
  state.people.push(p);
  return p;
}

// Maandelijkse relatie-onderhoud: verval, wegdrijven van vrienden.
export function tickPeople(state, rngHolder, log) {
  const rng = rngOf(rngHolder);
  for (const p of state.people) {
    if (!p.alive) continue;
    if (p.unborn && state.ageM >= p.bM) {
      p.unborn = false;
      log(t('log.sibling_born', { name: p.first }), 'family');
    }
    if (p.unborn) continue;
    const since = state.ageM - p.lastM;
    let decay = 0;
    if (p.role === 'friend') decay = since > 6 ? 0.5 : 0;
    else if (p.role === 'sibling') decay = since > 8 ? 0.25 : 0;
    else if (p.role === 'partner') decay = since > 2 ? 1.2 : 0.1;
    else if (p.role === 'mother' || p.role === 'father') decay = since > 12 ? 0.1 : 0;
    if (p.role !== 'partner' && p.rel > 70) decay *= 0.5;
    // Familiebanden zakken nooit helemaal weg
    const floor = p.role === 'mother' || p.role === 'father' ? 20 : p.role === 'sibling' ? 10 : 0;
    p.rel = clamp(Math.max(floor, p.rel - decay), 0, 100);
    if (p.rel < floor) p.rel = floor;
    if (p.role === 'friend' && p.rel < 6 && since > 12) {
      p.alive = false;
      p.left = true;
      log(t('log.friend_drift', { name: p.first }), 'people');
    }
    if (p.role === 'partner' && p.rel < 5 && since > 4) {
      endPartner(state, p, log, rng);
    }
  }
}

export function endPartner(state, p, log) {
  p.role = 'ex';
  p.status = 'ex';
  if (log) log(t('log.breakup', { name: p.first }), 'people');
}

export function describeRole(p) {
  return t('role.' + p.role);
}

export function allCountries() {
  return COUNTRIES;
}
