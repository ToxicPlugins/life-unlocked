import { h, icon, btn, clear } from '../dom.js';
import { app, go, registerScreen, backBar, toast, openSheet, confirmDialog, ageLabel, timeAgo } from '../app.js';
import { t } from '../../core/i18n.js';
import { formatMoney } from '../../core/util.js';
import { MAX_SAVES } from '../../core/storage.js';
import { Session } from '../../game/session.js';

export function downloadSave(state) {
  const text = app.storage.exportSave(state);
  const name = `life-unlocked-${state.char.first}-${state.char.last}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-') + '.json';
  try {
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast(t('saves.exported'));
  } catch {
    showExportText(text);
  }
  return text;
}

export function showExportText(text) {
  const ta = h('textarea', { readonly: true, onclick: (e) => e.target.select() }, text);
  const body = h('div', { class: 'stack' }, h('h2', null, t('saves.export_text')), h('p', { class: 'lead' }, t('saves.export_text.desc')), ta,
    btn(t('saves.copy'), async () => {
      try { await navigator.clipboard.writeText(text); toast(t('saves.copied')); } catch { ta.select(); toast(t('saves.copy_manual'), true); }
    }, { ic: 'copy' }));
  openSheet(body);
}

registerScreen('saves', (params = {}) => {
  const back = () => go(params.from === 'game' ? 'game' : 'menu');
  const root = h('div', { class: 'screen' });
  const body = h('div', { class: 'scroll' });

  function loadSave(id) {
    try {
      app.session = Session.load(app.storage, id);
      go('game', {});
    } catch (e) {
      toast(t(e.code === 'corrupt' ? 'saves.corrupt' : 'err.load_failed'), true);
    }
  }

  async function del(e) {
    if (!(await confirmDialog({ title: t('saves.delete'), text: t('saves.delete.confirm', { name: e.name }), confirmLabel: t('saves.delete'), danger: true }))) return;
    app.storage.deleteSave(e.id);
    if (app.session && app.session.state.id === e.id) app.session = null;
    render();
  }

  function exportSave(e) {
    try {
      const st = app.storage.loadGame(e.id);
      downloadSave(st);
    } catch {
      toast(t('saves.corrupt'), true);
    }
  }

  function openImport() {
    const ta = h('textarea', { placeholder: t('saves.import.placeholder'), 'aria-label': t('saves.import') });
    const file = h('input', { type: 'file', accept: '.json,application/json,text/plain', style: { display: 'none' }, onchange: async (ev) => {
      const f = ev.target.files && ev.target.files[0];
      if (!f) return;
      if (f.size > 5_000_000) return toast(t('saves.too_big'), true);
      ta.value = await f.text();
    } });
    const msg = h('p', { class: 'err' });
    const sheet = openSheet(h('div', { class: 'stack' }, h('h2', null, t('saves.import')), h('p', { class: 'lead' }, t('saves.import.desc')),
      btn(t('saves.choose_file'), () => file.click(), { kind: 'ghost', ic: 'upload' }), file, ta, msg,
      btn(t('saves.import.go'), () => {
        try {
          const s = app.storage.importSave(ta.value);
          sheet.close();
          toast(t('saves.imported', { name: `${s.char.first} ${s.char.last}` }));
          render();
        } catch (e) {
          msg.textContent = t('saves.err.' + (e.code || 'corrupt'));
        }
      }, { ic: 'check' })));
  }

  function render() {
    clear(root);
    clear(body);
    const saves = app.storage.listSaves();
    body.append(h('div', { class: 'row' }, btn(t('saves.import'), openImport, { kind: 'soft', ic: 'upload', cls: 'grow' })), h('p', { class: 'muted small' }, t('saves.count', { n: saves.length, max: MAX_SAVES })));
    if (app.storage.isMemory) body.append(h('p', { class: 'banner' }, t('storage.memory_warning')));
    if (!saves.length) body.append(h('div', { class: 'empty' }, icon('save', 36), h('p', null, t('saves.empty'))));
    const list = h('div', { class: 'list' });
    for (const e of saves) {
      const mine = app.session && app.session.state.id === e.id;
      list.append(h('div', { class: 'card stack-sm' },
        h('div', { class: 'row' }, h('div', { class: 'avatar' }, e.name[0]), h('div', { class: 'grow' }, h('b', null, e.name), h('small', { class: 'muted', style: { display: 'block' } }, `${ageLabel(e.ageM)} · ${t('diff.' + e.difficulty)} · ${formatMoney(e.money)}`), h('small', { class: 'muted' }, timeAgo(e.updatedAt))), e.dead ? h('span', { class: 'tag red' }, '†') : mine ? h('span', { class: 'tag' }, t('saves.active')) : null),
        h('div', { class: 'row wrap' },
          btn(e.dead ? t('saves.view') : t('saves.load'), () => loadSave(e.id), { cls: 'btn-sm grow', ic: 'play' }),
          btn('', () => exportSave(e), { kind: 'ghost', cls: 'btn-sm', ic: 'download', title: t('saves.export') }),
          btn('', () => del(e), { kind: 'danger', cls: 'btn-sm', ic: 'trash', title: t('saves.delete') }))));
    }
    body.append(list);
    root.append(backBar(t('menu.saves'), back), body);
  }
  render();
  return root;
});
