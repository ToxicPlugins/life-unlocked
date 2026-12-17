import { h } from '../dom.js';
import { go, registerScreen, backBar } from '../app.js';
import { t } from '../../core/i18n.js';
import { CHANGELOG } from '../../data/changelog.js';

registerScreen('changelog', () => {
  const body = h('div', { class: 'scroll' }, h('div', { class: 'stack changelog' }, CHANGELOG.map((c) =>
    h('div', { class: 'card' }, h('h3', null, `V${c.version}`, h('span', { class: 'muted small' }, ` · ${c.date}`)), h('b', null, c.title), h('ul', null, c.items.map((i) => h('li', null, i)))))));
  return h('div', { class: 'screen' }, backBar(t('menu.changelog'), () => go('menu')), body);
});
