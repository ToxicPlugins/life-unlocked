import { h, icon } from '../dom.js';
import { t } from '../../core/i18n.js';
import { formatMoney } from '../../core/util.js';
import { toast } from '../app.js';
import { ACTIVITIES, activityAvailable, activityCost, doActivity } from '../../sim/actions.js';
import { deltaChips } from '../parts.js';

export function apDots(st) {
  const max = st.difficulty === 'easy' ? 4 : 3;
  return h('span', { class: 'ap', 'aria-label': `${st.ap}/${max}` }, Array.from({ length: max }, (_, i) => h('i', { class: i < st.ap ? '' : 'off' })));
}

export function tabActivities(api) {
  const { session } = api;
  const st = session.state;
  const root = h('div', { class: 'stack' });
  root.append(h('div', { class: 'card row' }, h('div', { class: 'grow' }, h('b', null, t('act.points')), h('small', { class: 'muted', style: { display: 'block' } }, t('act.points.desc'))), apDots(st)));
  const grid = h('div', { class: 'act' });
  for (const id of Object.keys(ACTIVITIES)) {
    const a = ACTIVITIES[id];
    const av = activityAvailable(st, id);
    const cost = activityCost(st, id);
    grid.append(
      h('button', { class: 'act-card', type: 'button', disabled: st.dead || !av.ok ? true : undefined, onclick: () => run(id) },
        icon(a.icon, 26),
        h('b', null, t('act.' + id)),
        h('small', null, av.ok ? t('act.' + id + '.desc') + (cost ? ` · ${formatMoney(cost)}` : '') : t(av.why)))
    );
  }
  root.append(grid);
  function run(id) {
    const res = session.act((s) => doActivity(s, s, id));
    if (!res.ok) return toast(t(res.why), true);
    toast(res.msg);
    api.ctx.lastDelta = res.deltas;
    api.ctx.lastTitle = t('act.' + id);
    api.refresh();
  }
  return root;
}
