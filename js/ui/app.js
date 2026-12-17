// Applicatieschil: routering, toasts, sheets, bevestigingsdialogen. Houdt de globale UI-status bij.
import { h, icon, clear, btn } from './dom.js';
import { t, setLanguage } from '../core/i18n.js';

export const app = { storage: null, settings: null, session: null, root: null, screens: {}, current: null };

export function registerScreen(name, fn) {
  app.screens[name] = fn;
}

export function applySettings() {
  const s = app.settings;
  setLanguage(s.lang);
  document.documentElement.classList.toggle('big', !!s.bigText);
  document.documentElement.classList.toggle('no-anim', !s.animations);
  document.documentElement.lang = s.lang;
}

export function go(name, params = {}) {
  closeAllSheets();
  document.querySelectorAll('.toast').forEach((x) => x.remove());
  const fn = app.screens[name];
  if (!fn) throw new Error('Onbekend scherm: ' + name);
  app.current = name;
  const node = fn(params);
  clear(app.root).append(node);
  window.scrollTo(0, 0);
}

export function toast(msg, bad = false, ms = 2600) {
  const old = document.querySelector('.toast');
  if (old) old.remove();
  const el = h('div', { class: 'toast' + (bad ? ' bad' : ''), role: 'status' }, msg);
  document.body.append(el);
  setTimeout(() => el.remove(), ms);
}

export function closeAllSheets() {
  document.querySelectorAll('.overlay').forEach((o) => o.remove());
}

// Opent een onderste sheet. content: Node. Geeft { close, body } terug.
export function openSheet(content, { dismissible = true, onClose } = {}) {
  const body = h('div', { class: 'sheet-body' }, content);
  const sheet = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true' }, h('div', { class: 'grab' }), body);
  const overlay = h('div', { class: 'overlay' }, sheet);
  const close = () => {
    overlay.remove();
    if (onClose) onClose();
  };
  if (dismissible) overlay.addEventListener('click', (e) => e.target === overlay && close());
  document.body.append(overlay);
  return { close, body, overlay };
}

export function confirmDialog({ title, text, confirmLabel, danger = false }) {
  return new Promise((resolve) => {
    if (!app.settings.confirm && !danger) return resolve(true);
    let done = false;
    const finish = (v) => {
      if (done) return;
      done = true;
      sheet.close();
      resolve(v);
    };
    const sheet = openSheet(
      h('div', { class: 'stack' }, h('h2', null, title), text ? h('p', { class: 'lead' }, text) : null, h('div', { class: 'row' }, btn(t('ui.cancel'), () => finish(false), { kind: 'ghost', cls: 'grow' }), btn(confirmLabel || t('ui.ok'), () => finish(true), { kind: danger ? 'danger' : 'primary', cls: 'grow' }))),
      { onClose: () => finish(false) }
    );
  });
}

export function backBar(title, onBack, right) {
  return h('div', { class: 'topbar' }, h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('ui.back'), onclick: onBack }, icon('back', 22)), h('h1', null, title), right || null);
}

export function ageLabel(ageM) {
  const y = Math.floor(ageM / 12);
  const m = ageM % 12;
  if (y === 0) return t('age.months', { m });
  return m ? t('age.ym', { y, m }) : t('age.y', { y });
}

export function timeAgo(ts) {
  try {
    return new Date(ts).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}
