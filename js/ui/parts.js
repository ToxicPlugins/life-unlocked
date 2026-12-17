import { h, icon, bar } from './dom.js';
import { t } from '../core/i18n.js';
import { formatMoney } from '../core/util.js';

export const STAT_ICONS = { health: 'heart', happy: 'smile', intel: 'brain', looks: 'sparkle', energy: 'bolt', fitness: 'fitness', money: 'coin' };

export function deltaChips(deltas) {
  const keys = Object.keys(deltas || {});
  if (!keys.length) return h('p', { class: 'muted small' }, t('game.nothing_changed'));
  return h('div', { class: 'delta' }, keys.map((k, i) => {
    const v = deltas[k];
    const txt = k === 'money' ? `${v > 0 ? '+' : ''}${formatMoney(v)}` : `${v > 0 ? '+' : ''}${v}`;
    return h('span', { class: 'dchip ' + (v > 0 ? 'up' : 'down'), style: { animationDelay: i * 60 + 'ms' } }, `${t('stat.' + k)} ${txt}`);
  }));
}

export function statBlock(key, value) {
  const v = Math.round(value);
  const cls = v < 25 ? 'low' : v < 50 ? 'mid' : '';
  return h('div', { class: 'stat' }, h('div', { class: 'top' }, icon(STAT_ICONS[key], 16), t('stat.' + key), h('b', null, v)), bar(v, cls));
}

export function personAvatar(p) {
  return h('div', { class: 'avatar' }, (p.first || '?')[0]);
}
