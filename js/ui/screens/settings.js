import { h, icon, btn, clear } from '../dom.js';
import { app, go, registerScreen, backBar, toast, confirmDialog, applySettings } from '../app.js';
import { t, availableLanguages } from '../../core/i18n.js';
import { VERSION, SAVE_VERSION } from '../../version.js';
import { isStandalone, isIos } from '../pwa.js';

registerScreen('settings', (params = {}) => {
  const back = () => go(params.from === 'game' ? 'game' : 'menu');
  const root = h('div', { class: 'screen' });
  const body = h('div', { class: 'scroll' });
  const set = (k, v) => {
    app.settings = { ...app.settings, [k]: v };
    try { app.storage.setSettings(app.settings); } catch { toast(t('err.save_failed'), true); }
    applySettings();
    render();
  };
  const toggle = (label, desc, key) => h('button', { class: 'opt' + (app.settings[key] ? ' on' : ''), type: 'button', role: 'switch', 'aria-checked': String(!!app.settings[key]), onclick: () => set(key, !app.settings[key]) }, icon(app.settings[key] ? 'check' : 'x', 22), h('span', null, h('b', null, label), h('small', null, desc)));
  function render() {
    clear(root);
    clear(body);
    const langs = availableLanguages();
    body.append(h('div', { class: 'stack' },
      h('div', { class: 'card' }, h('h3', null, t('set.language')), h('div', { class: 'chips' }, langs.map((l) => h('button', { class: 'chip' + (app.settings.lang === l.code ? ' on' : ''), type: 'button', onclick: () => set('lang', l.code) }, l.name))), h('p', { class: 'muted small', style: { marginTop: '8px' } }, t('set.language.hint'))),
      toggle(t('set.bigtext'), t('set.bigtext.desc'), 'bigText'),
      toggle(t('set.animations'), t('set.animations.desc'), 'animations'),
      toggle(t('set.confirm'), t('set.confirm.desc'), 'confirm'),
      !isStandalone() && isIos() ? h('div', { class: 'card' }, h('h3', null, t('pwa.install')), h('p', { class: 'muted small' }, t('pwa.ios_hint'))) : null,
      h('div', { class: 'card' }, h('h3', null, t('set.data')), h('p', { class: 'muted small' }, t('set.data.desc')),
        btn(t('set.wipe'), async () => {
          if (!(await confirmDialog({ title: t('set.wipe'), text: t('set.wipe.confirm'), confirmLabel: t('set.wipe'), danger: true }))) return;
          app.storage.wipeAll();
          app.session = null;
          app.settings = app.storage.getSettings();
          applySettings();
          toast(t('set.wiped'));
          render();
        }, { kind: 'danger', ic: 'trash', cls: 'btn-block' })),
      h('div', { class: 'card' }, h('h3', null, t('set.about')), h('div', { class: 'kv' }, h('span', null, t('set.version')), h('b', null, 'V' + VERSION)), h('div', { class: 'kv' }, h('span', null, t('set.saveformat')), h('b', null, SAVE_VERSION)), h('div', { class: 'kv' }, h('span', null, t('set.storage')), h('b', null, app.storage.isMemory ? t('set.storage.memory') : t('set.storage.local'))))
    ));
    root.append(backBar(t('menu.settings'), back), body);
  }
  render();
  return root;
});
