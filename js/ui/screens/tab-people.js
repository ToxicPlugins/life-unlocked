import { h, icon, btn, clear, bar } from '../dom.js';
import { t } from '../../core/i18n.js';
import { formatMoney } from '../../core/util.js';
import { openSheet, toast, confirmDialog } from '../app.js';
import { alive, ageOf, playerAge, fullName } from '../../sim/people.js';
import { interact, makeFriend, findDate, propose, breakUp, GIFTS, canInteract } from '../../sim/actions.js';
import { price } from '../../sim/finance.js';
import { personAvatar } from '../parts.js';
import { apDots } from './tab-activities.js';

const GROUPS = [
  ['family', ['mother', 'father', 'sibling']],
  ['partner', ['partner']],
  ['friends', ['friend']],
];

export function tabPeople(api) {
  const { session } = api;
  const st = session.state;
  const root = h('div', { class: 'stack' });
  root.append(h('div', { class: 'card row' }, h('div', { class: 'grow' }, h('b', null, t('act.points'))), apDots(st)));
  const age = playerAge(st);
  const row = h('div', { class: 'row wrap' });
  row.append(btn(t('rel.make_friend'), () => run(makeFriend, 'friend'), { kind: 'soft', ic: 'users', cls: 'btn-sm grow' }));
  if (age >= 14) row.append(btn(t('rel.find_date'), () => run(findDate), { kind: 'soft', ic: 'heart', cls: 'btn-sm grow' }));
  root.append(row);

  for (const [g, roles] of GROUPS) {
    const list = st.people.filter((p) => p.alive && !p.unborn && roles.includes(p.role));
    if (!list.length) continue;
    root.append(h('div', { class: 'section-title' }, t('people.' + g)));
    const l = h('div', { class: 'list' });
    for (const p of list) {
      l.append(h('button', { class: 'li', type: 'button', onclick: () => openPerson(p.id) }, personAvatar(p),
        h('div', { class: 'grow' }, h('b', null, fullName(p)), h('small', null, `${t('role.' + p.role)}${p.status === 'married' ? ' · ' + t('rel.married') : ''} · ${t('age.y', { y: ageOf(st, p) })}`), bar(p.rel, p.rel < 25 ? 'low' : p.rel < 50 ? 'mid' : '')),
        h('b', { class: 'accent' }, Math.round(p.rel))));
    }
    root.append(l);
  }
  const gone = st.people.filter((p) => !p.alive || p.role === 'ex');
  if (gone.length) {
    root.append(h('div', { class: 'section-title' }, t('people.past')));
    const l = h('div', { class: 'list' });
    for (const p of gone.slice(-12)) {
      l.append(h('div', { class: 'li', style: { opacity: 0.65 } }, personAvatar(p), h('div', { class: 'grow' }, h('b', null, fullName(p)), h('small', null, t('role.' + p.role) + (p.diedM !== undefined ? ' · † ' + t('age.y', { y: Math.max(0, Math.floor((p.diedM - p.bM) / 12)) }) : p.left ? ' · ' + t('people.drifted') : '')))));
    }
    root.append(l);
  }
  function run(fn, kind) {
    const res = session.act((s) => fn(s, s));
    if (!res.ok) return toast(t(res.why), true);
    toast(res.msg);
    api.refresh();
  }

  function openPerson(id) {
    const body = h('div', { class: 'stack' });
    const sheet = openSheet(body);
    const draw = () => {
      const p = session.state.people.find((x) => x.id === id);
      clear(body);
      if (!p || !p.alive || p.role === 'ex') return sheet.close();
      body.append(
        h('div', { class: 'row' }, personAvatar(p), h('div', { class: 'grow' }, h('h2', { style: { margin: 0 } }, fullName(p)), h('span', { class: 'muted' }, `${t('role.' + p.role)} · ${t('age.y', { y: ageOf(session.state, p) })}`))),
        h('div', { class: 'chips' }, p.traits.map((x) => h('span', { class: 'tag' }, t('trait.' + x)))),
        h('div', null, h('div', { class: 'row small muted' }, t('rel.bond'), h('b', { class: 'grow', style: { textAlign: 'right', color: 'var(--text)' } }, Math.round(p.rel))), bar(p.rel, p.rel < 25 ? 'low' : p.rel < 50 ? 'mid' : '')),
        h('div', { class: 'row' }, h('span', { class: 'muted small grow' }, t('act.points')), apDots(session.state))
      );
      const doIt = (kind, tier) => {
        const res = session.act((s) => interact(s, s, id, kind, tier));
        if (!res.ok) return toast(t(res.why), true);
        toast(res.msg);
        api.refresh();
        draw();
      };
      const acts = h('div', { class: 'list' });
      acts.append(btn(t('rel.talk'), () => doIt('talk'), { kind: 'ghost', ic: 'chat' }), btn(t('rel.time'), () => doIt('time'), { kind: 'ghost', ic: 'clock' }), btn(t('rel.fight'), () => doIt('fight'), { kind: 'danger', ic: 'fire' }));
      body.append(acts);
      if (playerAge(session.state) >= 6) {
        body.append(h('div', { class: 'section-title', style: { margin: '6px 0 0' } }, t('rel.gift')), h('div', { class: 'row' }, GIFTS.map((g, i) => btn(formatMoney(Math.round(g * price(session.state))), () => doIt('gift', i), { kind: 'soft', ic: 'gift', cls: 'btn-sm grow' }))));
      }
      if (p.role === 'partner') {
        const row2 = h('div', { class: 'row' });
        if (p.status === 'dating') row2.append(btn(t('rel.propose'), async () => { const r = session.act((s) => propose(s, s, id)); if (!r.ok) return toast(t(r.why), true); toast(r.msg); api.refresh(); draw(); }, { ic: 'ring', cls: 'grow' }));
        row2.append(btn(t('rel.breakup'), async () => {
          if (!(await confirmDialog({ title: t('rel.breakup'), text: t('rel.breakup.confirm', { name: p.first }), confirmLabel: t('rel.breakup'), danger: true }))) return;
          const r = session.act((s) => breakUp(s, s, id));
          if (!r.ok) return toast(t(r.why), true);
          toast(r.msg);
          api.refresh();
          draw();
        }, { kind: 'danger', cls: 'grow' }));
        body.append(row2);
      }
    };
    draw();
  }
  return root;
}
