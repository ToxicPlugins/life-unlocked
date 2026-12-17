import './i18n/index.js';
import { createStorage } from './core/storage.js';
import { app, go, applySettings, toast } from './ui/app.js';
import { t } from './core/i18n.js';
import { registerServiceWorker } from './ui/pwa.js';
import './ui/screens/menu.js';
import './ui/screens/newgame.js';
import './ui/screens/game.js';
import './ui/screens/saves.js';
import './ui/screens/settings.js';
import './ui/screens/stats.js';
import './ui/screens/changelog.js';

function boot() {
  app.root = document.getElementById('app');
  app.storage = createStorage();
  app.settings = app.storage.getSettings();
  applySettings();
  window.addEventListener('error', () => {});
  go('menu');
  registerServiceWorker(() => toast(t('pwa.update'), false, 6000));
  window.__lu = app; app.go = go; // handig voor tests en debuggen
}

try {
  boot();
} catch (e) {
  const el = document.getElementById('app');
  if (el) el.textContent = 'Life Unlocked kon niet starten: ' + e.message;
  throw e;
}
