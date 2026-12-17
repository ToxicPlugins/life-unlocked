// Eigen iconenset (24x24, lijnstijl). Waarden zijn SVG-binnenwerk.
const C = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
const P = (d) => `<path d="${d}"/>`;
const R = (x, y, w, h, rx = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
export const ICONS = {
  heart: P('M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z'),
  smile: C(12, 12, 10) + P('M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01'),
  brain: P('M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z'),
  sparkle: P('M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z'),
  bolt: P('M13 2L4 14h7l-1 8 9-12h-7z'),
  fitness: P('M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11'),
  coin: C(12, 12, 10) + P('M14.5 9a2.6 2 0 0 0-2.5-1.5c-1.5 0-2.5.7-2.5 1.8 0 2.7 5 1.2 5 4 0 1.1-1 1.7-2.5 1.7a2.7 2 0 0 1-2.5-1.5M12 6v1.5M12 16.5V18'),
  home: P('M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10'),
  users: P('M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M21 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8') + C(10, 7, 4),
  briefcase: R(2, 7, 20, 14) + P('M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M2 13h20'),
  wallet: P('M20 7H5a2 2 0 0 1 0-4h13v4M3 5v14a2 2 0 0 0 2 2h15V7M16 14h2'),
  menu: P('M4 6h16M4 12h16M4 18h16'),
  plus: P('M12 5v14M5 12h14'),
  arrow: P('M5 12h14M13 6l6 6-6 6'),
  undo: P('M3 7v6h6M3 13a9 9 0 1 0 3-7.7L3 8'),
  check: P('M20 6L9 17l-5-5'),
  x: P('M18 6L6 18M6 6l12 12'),
  book: P('M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM20 17v4H6.5A2.5 2.5 0 0 1 4 18.5'),
  palette: P('M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.2-1.7-.4-1 .3-2.3 1.5-2.3H17a4 4 0 0 0 4-4c0-5-4-10-9-10zM7.5 11h.01M10 7.5h.01M14.5 7.5h.01'),
  leaf: P('M11 20A7 7 0 0 1 4 13c0-6 5-9 16-10-1 11-4 17-9 17zM4 21c3-5 6-8 11-11'),
  music: P('M9 18V5l12-2v13') + C(6, 18, 3) + C(18, 16, 3),
  moon: P('M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z'),
  settings: P('M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6'),
  save: P('M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2zM17 21v-8H7v8M7 3v5h8'),
  download: P('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3'),
  upload: P('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12'),
  trash: P('M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6'),
  info: C(12, 12, 10) + P('M12 16v-4M12 8h.01'),
  play: P('M6 3l14 9-14 9z'),
  unlock: R(4, 11, 16, 10) + P('M8 11V7a4 4 0 0 1 7.6-1.7M12 15v2'),
  chart: P('M3 3v18h18M7 14l4-4 3 3 5-6'),
  history: P('M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2'),
  user: P('M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2') + C(12, 7, 4),
  gift: R(3, 8, 18, 4) + P('M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5'),
  chat: P('M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'),
  clock: C(12, 12, 10) + P('M12 6v6l4 2'),
  fire: P('M12 2s5 4 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z'),
  ring: C(12, 15, 6) + P('M9 3h6l2 4H7z'),
  school: P('M22 10L12 5 2 10l10 5 10-5zM6 12v5c3 2 9 2 12 0v-5'),
  alert: P('M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z'),
  dice: R(3, 3, 18, 18, 3) + P('M8 8h.01M16 8h.01M8 16h.01M16 16h.01M12 12h.01'),
  pencil: P('M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z'),
  cross: P('M12 3v18M7 8h10'),
  back: P('M15 18l-6-6 6-6'),
  list: P('M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01'),
  run: P('M13 4a1 1 0 1 0 0 .01M4 17l5-1 2-4 3 2 2 6M10 9l3-1 3 3 3 .5'),
  copy: R(9, 9, 13, 13) + P('M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'),
};

export function iconSvg(name, size = 22, cls = '') {
  const inner = ICONS[name] || ICONS.info;
  return `<svg class="ic ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;
}
