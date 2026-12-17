import { h, icon, btn } from '../dom.js';
import { app, go, registerScreen } from '../app.js';
import { t } from '../../core/i18n.js';
import { VERSION } from '../../version.js';
import { isStandalone, isIos } from '../pwa.js';

registerScreen('menu', () => {
  const saves = app.storage.listSaves();
  const last = saves.find((s) => !s.dead) || null;
  const item = (ic, title, sub, onclick, { primary, disabled } = {}) =>
    h('button', { class: 'menu-item' + (primary ? ' primary' : ''), type: 'button', onclick, disabled: disabled ? true : undefined }, icon(ic, 26), h('span', null, title, sub ? h('small', null, sub) : null));
  return h(
    'div',
    { class: 'screen' },
    h('div', { class: 'scroll' },
      h('div', { class: 'menu-hero' }, h('div', { class: 'logo' }, icon('unlock', 44)), h('h1', null, 'Life ', h('span', null, 'Unlocked')), h('p', null, t('app.slogan'))),
      h('div', { class: 'menu-list' },
        item('plus', t('menu.new'), t('menu.new.sub'), () => go('newgame'), { primary: true }),
        item('play', t('menu.continue'), last ? `${last.name}` : t('menu.continue.none'), () => continueLast(last), { disabled: !last }),
        item('save', t('menu.saves'), t('menu.saves.sub', { n: saves.length }), () => go('saves')),
        item('chart', t('menu.stats'), null, () => go('stats')),
        item('settings', t('menu.settings'), null, () => go('settings')),
        item('history', t('menu.changelog'), null, () => go('changelog'))
      ),
      !isStandalone() && isIos() ? h('p', { class: 'muted small ios-hint', style: { textAlign: 'center', padding: '4px 24px' } }, t('pwa.ios_hint')) : null,
      app.storage.isMemory ? h('p', { class: 'banner', style: { margin: '8px 18px' } }, t('storage.memory_warning')) : null,
      h('div', { class: 'version' }, `V${VERSION}`)
    )
  );
});

function continueLast(last) {
  if (!last) return;
  go('game', { id: last.id });
}
