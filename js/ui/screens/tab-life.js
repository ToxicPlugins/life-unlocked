import { h, icon, btn } from '../dom.js';
import { t } from '../../core/i18n.js';
import { formatMoney } from '../../core/util.js';
import { statBlock, deltaChips } from '../parts.js';
import { toast } from '../app.js';
import { playerAge } from '../../sim/people.js';

export function tabLife(api) {
  const { session, ctx } = api;
  const st = session.state;
  const root = h('div', { class: 'stack' });
  const grid = h('div', { class: 'stat-grid' }, ['health', 'happy', 'intel', 'looks', 'energy', 'fitness'].map((k) => statBlock(k, st.stats[k])));
  root.append(h('div', { class: 'card glow' }, grid, h('div', { class: 'sep' }), h('div', { class: 'row' }, icon('coin', 18), h('span', { class: 'muted' }, t('stat.money')), h('b', { class: 'grow', style: { textAlign: 'right' } }, formatMoney(st.bank.balance)))));

  if (ctx.lastDelta) root.append(h('div', { class: 'card' }, h('h3', null, ctx.lastTitle || t('game.last_period')), deltaChips(ctx.lastDelta)));

  if (session.canUndo) {
    root.append(btn(t('game.undo', { n: st.undosLeft }), () => {
      if (session.undo()) {
        ctx.lastDelta = null;
        api.refresh(false);
        toast(t('game.undone'));
      }
    }, { kind: 'ghost', ic: 'undo' }));
  }
  if (st.difficulty === 'hard') root.append(h('div', { class: 'banner' }, t('game.hardcore_note')));

  if (st.dead) {
    root.append(h('div', { class: 'card grave' }, icon('cross', 40), h('h2', null, t('game.dead_title', { age: Math.floor(st.dead.ageM / 12) })), h('p', { class: 'muted' }, t(st.dead.cause))));
  }

  // Logboek gegroepeerd per levensjaar
  const limit = ctx.showAllLog ? st.log.length : 40;
  const entries = st.log.slice(-limit).reverse();
  const log = h('div', { class: 'log' });
  let lastYear = null;
  for (const e of entries) {
    const y = Math.floor(e.m / 12);
    if (y !== lastYear) {
      lastYear = y;
      log.append(h('div', { class: 'log-year' }, t('game.age_header', { age: y, year: st.char.birthYear + Math.floor((st.char.birthMonth + e.m) / 12) })));
    }
    log.append(h('div', { class: 'log-item ' + (e.type || '') }, h('span', { class: 'age' }, t('age.m_short', { m: e.m % 12 + 1 })), e.txt));
  }
  root.append(h('div', { class: 'section-title' }, t('game.log')), log);
  if (!ctx.showAllLog && st.log.length > 40) {
    root.append(btn(t('game.show_more'), () => { ctx.showAllLog = true; api.refresh(); }, { kind: 'ghost', cls: 'btn-sm' }));
  }
  return root;
}
