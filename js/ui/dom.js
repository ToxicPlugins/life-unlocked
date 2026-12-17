import { iconSvg } from './icons.js';

// Mini DOM-helper: h('div', {class:'x', onclick: fn}, 'tekst', child, [kids])
export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k === 'html') el.innerHTML = v;
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
  }
  append(el, kids);
  return el;
}

function append(el, kids) {
  for (const k of kids.flat(Infinity)) {
    if (k === null || k === undefined || k === false) continue;
    el.append(k.nodeType ? k : document.createTextNode(String(k)));
  }
}

export function icon(name, size = 22, cls = '') {
  const span = document.createElement('span');
  span.className = 'ic-wrap';
  span.innerHTML = iconSvg(name, size, cls);
  return span;
}

export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
  return el;
}

export function btn(label, onclick, { kind = 'primary', ic, disabled, cls = '', title } = {}) {
  return h('button', { class: `btn btn-${kind} ${cls}`, type: 'button', onclick, disabled: disabled ? true : undefined, title }, ic ? icon(ic, 20) : null, label ? h('span', null, label) : null);
}

export function bar(value, cls = '') {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return h('div', { class: `bar ${cls}`, role: 'progressbar', 'aria-valuenow': v, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('div', { class: 'bar-fill', style: { width: v + '%' } }));
}
