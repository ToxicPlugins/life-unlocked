import '../js/i18n/index.js';
import { createStorage } from '../js/core/storage.js';
import { Session } from '../js/game/session.js';
import { createLife, createRandomLife } from '../js/sim/state.js';
import { advance, run } from '../js/sim/engine.js';
import { resolveChoice, chooseGraduate, chooseRetire } from '../js/sim/events.js';

export function memBackend() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k), _m: m };
}
export const memStorage = () => createStorage(memBackend());

export const baseConfig = (over = {}) => ({
  first: 'Test', last: 'Speler', gender: 'f', country: 'nl', city: 'Utrecht', birthYear: 2000, wealth: 2,
  talents: ['sport'], traits: ['ambitieus', 'vriendelijk'], looks: 60, intel: 70, difficulty: 'normal', seed: 12345, ...over,
});

// Handelt openstaande keuzes automatisch af (eerste betaalbare keuze).
export function autoResolve(state, { field = null, retire = true } = {}) {
  let guard = 0;
  while (state.pending && guard++ < 10) {
    const p = state.pending;
    if (p.id === 'sys_graduate') chooseGraduate(state, state, field);
    else if (p.id === 'sys_retire') chooseRetire(state, state, retire);
    else {
      let ok = false;
      for (let i = 0; i < 5 && !ok; i++) ok = resolveChoice(state, state, i).ok;
      if (!ok) throw new Error('kon geen keuze afhandelen voor ' + p.id);
    }
  }
}

// Simuleert `months` maanden en handelt alle onderbrekingen af.
export function advanceFully(state, months, opts = {}) {
  advance(state, state, months);
  let guard = 0;
  while (!state.dead && (state.pending || state.remaining > 0) && guard++ < 400) {
    autoResolve(state, opts);
    run(state, state);
  }
  return state;
}
export function liveUntilDead(state, opts = {}, maxYears = 140) {
  for (let y = 0; y < maxYears && !state.dead; y++) advanceFully(state, 12, opts);
  return state;
}
export { createStorage, Session, createLife, createRandomLife, advance, run };
