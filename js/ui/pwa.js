export const isStandalone = () => (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches) || globalThis.navigator?.standalone === true;
export const isIos = () => /iPhone|iPad|iPod/.test(globalThis.navigator?.userAgent || '');

export function registerServiceWorker(onUpdate) {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js', { scope: './' })
      .then((reg) => {
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller && onUpdate) onUpdate();
          });
        });
      })
      .catch(() => {});
  });
}
