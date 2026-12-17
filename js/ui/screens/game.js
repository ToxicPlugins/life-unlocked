import { h, icon, btn, clear, bar } from '../dom.js';
import { app, go, registerScreen, openSheet, toast, confirmDialog, ageLabel, closeAllSheets } from '../app.js';
import { t, eventText, fill } from '../../core/i18n.js';
import { formatMoney } from '../../core/util.js';
import { Session } from '../../game/session.js';
import { eventById, calYear } from '../../sim/events.js';
import { playerAge } from '../../sim/people.js';
import { FIELD_IDS } from '../../data/jobs.js';
import { canEnterField } from '../../sim/education.js';
import { tabLife } from './tab-life.js';
import { tabActivities } from './tab-activities.js';
import { tabPeople } from './tab-people.js';
import { tabCareer } from './tab-career.js';
import { tabMoney } from './tab-money.js';
import { deltaChips } from '../parts.js';
import { openGameMenu } from './gamemenu.js';
import { openSummary } from './summary.js';

const TABS = [
  ['life', 'home'],
  ['activities', 'bolt'],
  ['people', 'users'],
  ['career', 'briefcase'],
  ['money', 'wallet'],
];
const RENDER = { life: tabLife, activities: tabActivities, people: tabPeople, career: tabCareer, money: tabMoney };

registerScreen('game', (params = {}) => {
  if (params.id) {
    try {
      app.session = Session.load(app.storage, params.id);
    } catch (e) {
      toast(t('err.load_failed'), true);
      return app.screens.menu();
    }
  }
  const session = app.session;
  const ctx = { tab: 'life', lastDelta: null, lastTitle: null, showAllLog: false };
  const root = h('div', { class: 'screen' });
  const hud = h('div', { class: 'hud' });
  const content = h('div', { class: 'content' });
  const actions = h('div', { class: 'bottom-actions' });
  const nav = h('nav', { class: 'nav' });
  root.append(hud, content, actions, nav);

  const s = () => session.state;

  const api = {
    session,
    ctx,
    refresh,
    advance,
    setTab,
    handleAfter,
    toast,
    openPending,
  };

  function renderHud() {
    const st = s();
    clear(hud);
    hud.append(
      h('div', { class: 'who' }, h('b', null, `${st.char.first} ${st.char.last}`), h('small', null, `${ageLabel(st.ageM)} · ${calYear(st)}`)),
      h('span', { class: 'money-chip' + (st.bank.balance < 0 ? ' neg' : '') }, formatMoney(st.bank.balance)),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('ui.menu'), onclick: () => openGameMenu(api) }, icon('menu', 22))
    );
  }

  function renderActions() {
    clear(actions);
    const st = s();
    if (st.dead) {
      actions.append(btn(t('game.summary'), () => openSummary(api), { ic: 'info' }), btn(t('menu.new'), () => go('newgame'), { kind: 'ghost', ic: 'plus' }));
      return;
    }
    actions.append(btn(t('game.plus_month'), () => advance(1), { ic: 'clock', kind: 'soft' }), btn(t('game.plus_year'), () => advance(12), { ic: 'play' }));
  }

  function renderNav() {
    clear(nav);
    for (const [id, ic] of TABS) {
      nav.append(h('button', { type: 'button', class: ctx.tab === id ? 'on' : '', onclick: () => setTab(id), 'aria-label': t('tab.' + id) }, icon(ic, 24), h('span', null, t('tab.' + id))));
    }
  }

  function renderContent(keepScroll = true) {
    const top = content.scrollTop;
    clear(content);
    content.append(h('div', { class: 'tabpane' }, RENDER[ctx.tab](api)));
    if (keepScroll) content.scrollTop = top;
  }

  function refresh(keepScroll = true) {
    renderHud();
    renderActions();
    renderNav();
    renderContent(keepScroll);
  }

  function setTab(id) {
    ctx.tab = id;
    refresh(false);
    content.scrollTop = 0;
  }

  function advance(n) {
    if (s().dead) return;
    if (s().pending) return openPending();
    const res = session.advance(n);
    ctx.lastDelta = res.deltas;
    ctx.lastTitle = n === 1 ? t('game.last_month') : t('game.last_year');
    if (session.saveError) toast(t('err.save_failed'), true);
    refresh(false);
    content.scrollTop = 0;
    handleAfter(res);
  }

  function handleAfter() {
    const st = s();
    if (st.dead) {
      refresh(false);
      return setTimeout(() => openSummary(api), 450);
    }
    if (st.pending) return openPending();
  }

  function openPending() {
    const st = s();
    const p = st.pending;
    if (!p) return;
    if (p.id === 'sys_graduate') return openGraduate();
    if (p.id === 'sys_retire') return openRetire();
    const ev = eventById(p.id);
    const txt = eventText(p.id);
    const body = h('div', { class: 'stack' });
    const sheet = openSheet(body, { dismissible: false });
    const showChoices = () => {
      clear(body);
      body.append(h('h2', null, txt ? fill(txt.t, p.ctx) : p.id), h('p', { class: 'lead' }, txt ? fill(txt.d, p.ctx) : ''));
      ev.ch.forEach((c, i) => {
        const afford = !c.cost || st.bank.balance >= c.cost;
        const label = txt && txt.c[i] ? fill(txt.c[i].l, p.ctx) : String(i);
        body.append(
          h('button', { class: 'choice', type: 'button', disabled: afford ? undefined : true, onclick: () => choose(i) },
            h('span', null, label, !afford ? h('small', null, t('err.afford')) : null),
            c.cost ? h('span', { class: 'tag grey' }, formatMoney(c.cost)) : icon('arrow', 18))
        );
      });
    };
    const choose = (i) => {
      const res = session.choose(i);
      if (!res.ok) return toast(t(res.why || 'err.unknown'), true);
      clear(body);
      body.append(
        h('h2', null, res.title),
        h('p', { class: 'lead', style: { color: 'var(--text)' } }, res.result),
        deltaChips(res.deltas),
        btn(t('ui.continue'), () => {
          sheet.close();
          afterEvent();
        }, { ic: 'arrow', cls: 'btn-block' })
      );
      ctx.lastDelta = res.deltas;
      ctx.lastTitle = res.title;
      refresh();
    };
    showChoices();
  }

  function afterEvent() {
    const st = s();
    if (st.remaining > 0 && !st.dead) {
      const res = session.resume();
      ctx.lastDelta = res.deltas;
      refresh(false);
      handleAfter(res);
    } else refresh();
  }

  function openGraduate() {
    const st = s();
    const txt = eventText('sys_graduate');
    const body = h('div', { class: 'stack' });
    const sheet = openSheet(body, { dismissible: false });
    body.append(h('h2', null, txt.t), h('p', { class: 'lead' }, txt.d));
    for (const f of FIELD_IDS) {
      const ok = canEnterField(st, f);
      body.append(h('button', { class: 'choice', type: 'button', disabled: ok.ok ? undefined : true, onclick: () => pick(f) }, h('span', null, t('field.' + f), h('small', null, ok.ok ? t('field.' + f + '.desc') : t(ok.why))), icon('school', 20)));
    }
    body.append(btn(t('sys.grad.work'), () => pick(null), { kind: 'ghost', ic: 'briefcase' }));
    const pick = (f) => {
      const r = session.graduate(f);
      if (!r.ok) return toast(t(r.why), true);
      sheet.close();
      afterEvent();
    };
  }

  function openRetire() {
    const txt = eventText('sys_retire');
    const body = h('div', { class: 'stack' });
    const sheet = openSheet(body, { dismissible: false });
    body.append(h('h2', null, txt.t), h('p', { class: 'lead' }, txt.d));
    const pick = (yes) => {
      const r = session.retireChoice(yes);
      if (!r.ok) return toast(t(r.why), true);
      sheet.close();
      afterEvent();
    };
    body.append(btn(txt.c[0].l, () => pick(true), { ic: 'check' }), btn(txt.c[1].l, () => pick(false), { kind: 'ghost', ic: 'briefcase' }));
  }

  refresh(false);
  // Hervat een openstaande gebeurtenis (bijv. na herladen).
  setTimeout(() => {
    if (s().dead) return;
    if (s().pending) openPending();
  }, 250);
  return root;
});
