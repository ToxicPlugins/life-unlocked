import { h, icon, btn } from '../dom.js';
import { app, go, openSheet, toast, confirmDialog } from '../app.js';
import { t } from '../../core/i18n.js';
import { deepClone, uid } from '../../core/util.js';
import { createRng } from '../../core/rng.js';
import { downloadSave } from './saves.js';

export function openGameMenu(api) {
  const { session } = api;
  const body = h('div', { class: 'stack' });
  const sheet = openSheet(body);
  const item = (ic, label, fn, kind = 'ghost') => btn(label, () => { sheet.close(); fn(); }, { kind, ic });
  body.append(
    h('h2', null, t('gm.title')),
    item('save', t('gm.save_now'), () => {
      session.persist();
      toast(session.saveError ? t('err.save_failed') : t('gm.saved'), !!session.saveError);
    }),
    item('copy', t('gm.save_copy'), () => {
      try {
        const copy = deepClone(session.state);
        copy.id = uid(createRng(Date.now() >>> 0));
        copy.char = { ...copy.char };
        app.storage.saveGame(copy);
        toast(t('gm.copy_saved'));
      } catch (e) {
        toast(t('err.save_failed'), true);
      }
    }),
    item('download', t('gm.export'), () => downloadSave(session.state)),
    item('save', t('menu.saves'), () => go('saves', { from: 'game' })),
    item('settings', t('menu.settings'), () => go('settings', { from: 'game' })),
    item('chart', t('menu.stats'), () => go('stats', { from: 'game' })),
    item('home', t('gm.to_menu'), () => { session.persist(); go('menu'); }, 'soft')
  );
}
