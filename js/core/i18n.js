// Vertaalsysteem. Talen registreren zich met registerLanguage(); ontbrekende sleutels vallen terug op het Nederlands.
// Nieuwe taal toevoegen: maak js/i18n/<code>.js (zie nl.js), registreer hem in js/i18n/index.js.
const languages = {};
const FALLBACK = 'nl';
let current = FALLBACK;

export function registerLanguage(code, { name, dict = {}, events = {} }) {
  languages[code] = { name, dict, events };
}

export function availableLanguages() {
  return Object.entries(languages).map(([code, l]) => ({ code, name: l.name }));
}

export function setLanguage(code) {
  if (languages[code]) current = code;
  return current;
}

export function getLanguage() {
  return current;
}

function interpolate(str, params) {
  if (!params) return str;
  return str.replace(/\{(\w+)\}/g, (m, k) => (params[k] !== undefined && params[k] !== null ? String(params[k]) : m));
}

export function hasKey(key) {
  return !!(languages[FALLBACK] && key in languages[FALLBACK].dict);
}

export function t(key, params) {
  const l = languages[current];
  let s = l && key in l.dict ? l.dict[key] : undefined;
  if (s === undefined && languages[FALLBACK]) s = languages[FALLBACK].dict[key];
  if (s === undefined) return key;
  return interpolate(s, params);
}

// Teksten van gebeurtenissen: { t: titel, d: tekst, c: [{ l: label, r: [resultaten] }] }
export function eventText(id) {
  const l = languages[current];
  return (l && l.events[id]) || (languages[FALLBACK] && languages[FALLBACK].events[id]) || null;
}

export function fill(str, params) {
  return interpolate(str, params);
}
