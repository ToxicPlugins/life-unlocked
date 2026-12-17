import { h, icon, btn } from '../dom.js';
import { app, go, openSheet } from '../app.js';
import { t } from '../../core/i18n.js';
import { formatMoney } from '../../core/util.js';
import { playerAge, fullName } from '../../sim/people.js';
import { JOBS } from '../../data/jobs.js';

export function openSummary(api) {
  const st = api.session.state;
  const best = st.work.history.concat(st.work.job ? [st.work.job] : []).map((x) => x.id).sort((a, b) => (JOBS[b]?.pay || 0) - (JOBS[a]?.pay || 0))[0];
  const kv = (k, v) => h('div', { class: 'kv' }, h('span', null, k), h('b', null, v));
  const body = h('div', { class: 'stack' },
    h('div', { class: 'grave' }, icon(st.dead ? 'cross' : 'user', 40), h('h2', null, `${st.char.first} ${st.char.last}`), h('p', { class: 'muted' }, st.dead ? t('summary.died', { age: Math.floor(st.dead.ageM / 12), cause: t(st.dead.cause) }) : t('summary.alive', { age: playerAge(st) }))),
    h('div', { class: 'card' },
      kv(t('summary.born'), `${st.char.city}, ${t('country.' + st.char.country)} · ${st.char.birthYear}`),
      kv(t('summary.money'), formatMoney(st.bank.balance)),
      kv(t('summary.peak'), formatMoney(st.peakMoney)),
      kv(t('summary.best_job'), best ? t('job.' + best) : '—'),
      kv(t('summary.education'), st.edu.level >= 2 ? t('field.' + st.edu.completedField) : st.edu.level === 1 ? t('edu.done_secondary') : st.edu.level === 0 ? t('edu.done_primary') : t('edu.none')),
      kv(t('summary.events'), st.counters.events),
      kv(t('summary.family'), st.people.filter((p) => ['mother', 'father', 'sibling', 'partner', 'late_partner'].includes(p.role)).map((p) => p.first).join(', ') || '—')
    ),
    st.dead ? btn(t('menu.new'), () => go('newgame'), { ic: 'plus' }) : null,
    btn(t('gm.to_menu'), () => go('menu'), { kind: 'ghost', ic: 'home' })
  );
  openSheet(body);
}
