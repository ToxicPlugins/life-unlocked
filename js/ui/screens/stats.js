import { h, icon, clear } from '../dom.js';
import { app, go, registerScreen, backBar, ageLabel } from '../app.js';
import { t } from '../../core/i18n.js';
import { formatMoney } from '../../core/util.js';
import { playerAge } from '../../sim/people.js';

registerScreen('stats', (params = {}) => {
  const back = () => go(params.from === 'game' ? 'game' : 'menu');
  const p = app.storage.getProfile();
  const kv = (k, v) => h('div', { class: 'kv' }, h('span', null, k), h('b', null, v));
  const causes = Object.entries(p.causes).sort((a, b) => b[1] - a[1]);
  const st = params.from === 'game' && app.session ? app.session.state : null;
  const body = h('div', { class: 'scroll' }, h('div', { class: 'stack' },
    st ? h('div', { class: 'card glow' }, h('h3', null, t('stats.current')),
      kv(t('stats.name'), `${st.char.first} ${st.char.last}`), kv(t('stats.age'), ageLabel(st.ageM)), kv(t('stats.months'), st.counters.months), kv(t('stats.events'), st.counters.events), kv(t('summary.peak'), formatMoney(st.peakMoney))) : null,
    h('div', { class: 'card' }, h('h3', null, t('stats.total')),
      kv(t('stats.lives'), p.lives), kv(t('stats.deaths'), p.deaths), kv(t('stats.oldest'), p.oldest ? t('age.y', { y: p.oldest }) : '—'), kv(t('stats.richest'), formatMoney(p.richest)), kv(t('stats.months'), p.months), kv(t('stats.events'), p.events), kv(t('stats.best_job'), p.bestJob ? t('job.' + p.bestJob) : '—')),
    h('div', { class: 'card' }, h('h3', null, t('stats.causes')), causes.length ? causes.map(([c, n]) => kv(t(c), n)) : h('p', { class: 'muted small' }, t('stats.no_deaths')))));
  return h('div', { class: 'screen' }, backBar(t('menu.stats'), back), body);
});
