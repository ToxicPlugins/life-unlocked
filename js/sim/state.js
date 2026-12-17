import { SAVE_VERSION } from '../version.js';
import { COUNTRIES, countryById } from '../data/countries.js';
import { TRAIT_IDS, TALENT_IDS, TALENTS, traitMod, WEALTH } from '../data/traits.js';
import { randomFirst, randomLast } from '../data/names.js';
import { createRng, randomSeed } from '../core/rng.js';
import { clamp, cleanName, uid } from '../core/util.js';
import { generateFamily } from './people.js';
import { DIFFICULTY, DIFFICULTY_IDS } from './difficulty.js';
import { t } from '../core/i18n.js';

export const LOOKS_INTEL_BUDGET = 140; // vrije start: looks + intelligentie samen maximaal dit
export const MAX_TALENTS = 2;
export const MAX_TRAITS = 3;
export const MIN_YEAR = 1900;

export const currentYear = () => new Date().getFullYear();

// Valideert de invoer van het personagecreatie-scherm. Geeft { fieldKey: i18nKey } terug (leeg = geldig).
export function validateCharacter(c) {
  const e = {};
  const first = cleanName(c.first);
  const last = cleanName(c.last);
  if (first.length < 1) e.first = 'err.name_empty';
  if (last.length < 1) e.last = 'err.name_empty';
  if (!['m', 'f', 'x'].includes(c.gender)) e.gender = 'err.gender';
  if (!COUNTRIES.some((x) => x.id === c.country)) e.country = 'err.country';
  if (!cleanName(c.city)) e.city = 'err.city';
  const y = Number(c.birthYear);
  if (!Number.isInteger(y) || y < MIN_YEAR || y > currentYear()) e.birthYear = 'err.year';
  if (!(c.wealth >= 0 && c.wealth < WEALTH.length)) e.wealth = 'err.wealth';
  if ((c.talents || []).length > MAX_TALENTS || (c.talents || []).some((x) => !TALENT_IDS.includes(x))) e.talents = 'err.talents';
  if ((c.traits || []).length > MAX_TRAITS || (c.traits || []).some((x) => !TRAIT_IDS.includes(x))) e.traits = 'err.traits';
  const looks = Number(c.looks);
  const intel = Number(c.intel);
  if (!(looks >= 10 && looks <= 95) || !(intel >= 10 && intel <= 95)) e.points = 'err.points';
  else if (looks + intel > LOOKS_INTEL_BUDGET) e.points = 'err.points_budget';
  if (!DIFFICULTY_IDS.includes(c.difficulty)) e.difficulty = 'err.difficulty';
  return e;
}

export function randomCharacter(rngHolder, difficulty = 'normal') {
  const rng = createRng(0);
  rng.holder.rng = rngHolder.rng ?? randomSeed();
  const country = rng.weighted(COUNTRIES, (c) => (c.id === 'nl' ? 4 : c.id === 'us' ? 2 : 1));
  const gender = rng.pick(['m', 'f', 'm', 'f', 'x']);
  const year = rng.int(1950, currentYear());
  const looks = clamp(Math.round(rng.normal(55, 14)), 15, 90);
  const intel = clamp(Math.round(rng.normal(55, 14)), 15, 90);
  const c = {
    first: randomFirst(rng, country.grp, gender),
    last: randomLast(rng, country.grp),
    gender,
    country: country.id,
    city: rng.pick(country.cities),
    birthYear: year,
    wealth: rng.weighted([0, 1, 2, 3, 4], (w) => [0.12, 0.25, 0.4, 0.18, 0.05][w]),
    talents: rng.shuffle(TALENT_IDS).slice(0, rng.int(1, 2)),
    traits: rng.shuffle(TRAIT_IDS).slice(0, 3),
    looks,
    intel: Math.min(intel, LOOKS_INTEL_BUDGET - looks),
    difficulty,
  };
  rngHolder.rng = rng.holder.rng;
  return c;
}

// Maakt een nieuwe levensstatus (geboorte). `config` moet geldig zijn (validateCharacter).
export function createLife(config, mode = 'free') {
  const seed = config.seed ?? randomSeed();
  const holder = { rng: seed >>> 0 };
  const rng = createRng(0);
  rng.holder.rng = holder.rng;
  const first = cleanName(config.first);
  const last = cleanName(config.last);
  const traits = config.traits.slice(0, MAX_TRAITS);
  const talents = config.talents.slice(0, MAX_TALENTS);
  const d = DIFFICULTY[config.difficulty];
  const state = {
    v: SAVE_VERSION,
    id: uid(rng),
    rng: rng.holder.rng,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    mode,
    difficulty: config.difficulty,
    char: {
      first,
      last,
      gender: config.gender,
      country: config.country,
      city: cleanName(config.city, 30),
      birthYear: Number(config.birthYear),
      birthMonth: rng.int(0, 11),
      talents,
      traits,
    },
    ageM: 0,
    stats: {
      health: clamp(Math.round(70 + rng.int(0, 20) + (TALENTS.sport ? 0 : 0))),
      happy: 70,
      intel: clamp(Math.round(config.intel)),
      looks: clamp(Math.round(config.looks)),
      energy: 80,
      fitness: 40 + (talents.includes('sport') ? 8 : 0),
    },
    bank: { balance: 0, tx: [] },
    peakMoney: 0,
    family: { wealth: config.wealth },
    people: [],
    edu: { stage: 'none', field: null, monthsIn: 0, years: 0, grades: 60, level: -1, dropped: false, repeats: 0 },
    work: { job: null, history: [], monthsWorked: 0, earned: 0, retired: false, pension: 0, benefitMonths: 0, lastNet: 0, quitVoluntarily: false, lowPerfM: 0 },
    housing: 'parents',
    lifestyle: 1,
    ap: d.apMax,
    flags: {},
    seen: {},
    lastEventM: -99,
    log: [],
    pending: null,
    remaining: 0,
    dead: null,
    lastMonth: { inc: 0, exp: 0 },
    counters: { events: 0, months: 0 },
    undosLeft: d.undos,
  };
  state.rng = rng.holder.rng;
  generateFamily(state, state);
  const parents = state.people.filter((p) => p.role === 'mother' || p.role === 'father');
  state.log.push({ m: 0, txt: t('log.born', { name: `${first} ${last}`, city: state.char.city, country: t('country.' + state.char.country) }), type: 'life' });
  if (parents.length) state.log.push({ m: 0, txt: t('log.parents', { mother: parents[0].first, father: parents[1] ? parents[1].first : '' }), type: 'family' });
  return state;
}

// Willekeurig leven: genereert alles automatisch.
export function createRandomLife(difficulty = 'normal', seed = randomSeed()) {
  const h = { rng: seed >>> 0 };
  const c = randomCharacter(h, difficulty);
  c.seed = h.rng;
  return createLife(c, 'random');
}

export const countryName = (id) => t('country.' + id);
export { countryById };
