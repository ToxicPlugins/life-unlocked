export const clamp = (v, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));
export const round = (v) => Math.round(v);
export const deepClone = (o) => JSON.parse(JSON.stringify(o));
export const lerp = (a, b, t) => a + (b - a) * t;

export function uid(rng) {
  return (
    Date.now().toString(36).slice(-4) +
    Math.floor(rng.next() * 36 ** 5)
      .toString(36)
      .padStart(5, '0')
  );
}

// Eenvoudige, snelle hash (FNV-1a) voor integriteitscontrole van exports. Geen beveiliging.
export function hashString(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

export function formatMoney(n) {
  const v = Math.round(n);
  const s = Math.abs(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (v < 0 ? '-' : '') + '€ ' + s;
}

export function cleanName(s, max = 24) {
  return String(s ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}
