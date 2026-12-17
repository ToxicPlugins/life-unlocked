import { h, icon, btn } from '../dom.js';
import { t } from '../../core/i18n.js';
import { formatMoney } from '../../core/util.js';
import { toast } from '../app.js';
import { incomeLines, expenseLines, HOUSING, LIFESTYLE, price } from '../../sim/finance.js';
import { setHousing, setLifestyle } from '../../sim/actions.js';
import { playerAge } from '../../sim/people.js';

export function tabMoney(api) {
  const { session, ctx } = api;
  const st = session.state;
  const age = playerAge(st);
  const root = h('div', { class: 'stack' });
  const neg = st.bank.balance < 0;
  root.append(h('div', { class: 'card glow' }, h('div', { class: 'muted small' }, t('fin.balance')), h('div', { class: 'money-big ' + (neg ? 'neg' : '') }, formatMoney(st.bank.balance)), neg ? h('p', { class: 'small neg' }, t('fin.overdraft')) : null,
    h('div', { class: 'row small muted', style: { marginTop: '6px' } }, h('span', { class: 'grow' }, t('fin.last_month')), h('span', { class: 'pos' }, '+' + formatMoney(st.lastMonth.inc)), h('span', { class: 'neg' }, '-' + formatMoney(st.lastMonth.exp)))));

  const inc = incomeLines(st);
  const exp = expenseLines(st);
  const lines = h('div', { class: 'card' }, h('h3', null, t('fin.forecast')));
  if (!inc.length && !exp.length) lines.append(h('p', { class: 'muted small' }, t('fin.none')));
  for (const l of inc) lines.append(h('div', { class: 'tx' }, h('span', null, l.l), h('b', { class: 'pos' }, '+' + formatMoney(l.a))));
  for (const l of exp) lines.append(h('div', { class: 'tx' }, h('span', null, l.l), h('b', { class: 'neg' }, formatMoney(l.a))));
  root.append(lines);

  if (age >= 18) {
    const run = (fn) => {
      const res = session.act((s) => fn(s));
      if (!res.ok) return toast(t(res.why), true);
      toast(res.msg);
      api.refresh();
    };
    const hs = h('div', { class: 'card' }, h('h3', null, t('fin.housing')), h('div', { class: 'chips' }, Object.keys(HOUSING).map((k) => h('button', { type: 'button', class: 'chip' + (st.housing === k ? ' on' : ''), disabled: age < HOUSING[k].minAge ? true : undefined, onclick: () => run((s) => setHousing(s, k)) }, t('housing.' + k) + (HOUSING[k].rent ? ` · ${formatMoney(HOUSING[k].rent * price(st))}` : '')))), h('p', { class: 'muted small', style: { marginTop: '8px' } }, t('fin.deposit_hint')));
    const ls = h('div', { class: 'card' }, h('h3', null, t('fin.lifestyle')), h('div', { class: 'seg' }, LIFESTYLE.map((l) => h('button', { type: 'button', class: st.lifestyle === l.id ? 'on' : '', onclick: () => run((s) => setLifestyle(s, l.id)) }, t('lifestyle.' + l.id)))), h('p', { class: 'muted small', style: { marginTop: '8px' } }, t('lifestyle.' + st.lifestyle + '.desc')));
    root.append(hs, ls);
  }

  const tx = h('div', { class: 'card' }, h('h3', null, t('fin.history')));
  const list = st.bank.tx.slice(-40).reverse();
  if (!list.length) tx.append(h('p', { class: 'muted small' }, t('fin.no_tx')));
  for (const x of list) {
    tx.append(h('div', { class: 'tx' }, h('span', null, x.l, h('small', null, t('age.y', { y: Math.floor(x.m / 12) }) + ' · ' + t('age.m_short', { m: (x.m % 12) + 1 }))), h('b', { class: x.a >= 0 ? 'pos' : 'neg' }, (x.a >= 0 ? '+' : '') + formatMoney(x.a))));
  }
  root.append(tx);
  return root;
}
