import { APP_ID, EXPORT_FORMAT, SAVE_VERSION, VERSION } from '../version.js';
import { hashString, deepClone, uid } from './util.js';
import { migrate, validateSave, SaveVersionError } from './migrations.js';
import { createRng } from './rng.js';

export const MAX_SAVES = 20;
const K_INDEX = 'lu.index';
const K_SAVE = 'lu.save.';
const K_SETTINGS = 'lu.settings';
const K_PROFILE = 'lu.profile';

export const DEFAULT_SETTINGS = { lang: 'nl', bigText: false, animations: true, confirm: true };
export const DEFAULT_PROFILE = {
  lives: 0,
  deaths: 0,
  months: 0,
  oldest: 0,
  richest: 0,
  events: 0,
  causes: {},
  bestJob: '',
};

function memoryBackend() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
    memory: true,
  };
}

export function defaultBackend() {
  try {
    const ls = globalThis.localStorage;
    if (!ls) return memoryBackend();
    ls.setItem('lu.test', '1');
    ls.removeItem('lu.test');
    return ls;
  } catch {
    return memoryBackend();
  }
}

export class StorageError extends Error {
  constructor(code, msg) {
    super(msg || code);
    this.code = code;
  }
}

export function createStorage(backend = defaultBackend()) {
  const readJson = (k, fallback) => {
    try {
      const raw = backend.getItem(k);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };
  const writeJson = (k, v) => {
    try {
      backend.setItem(k, JSON.stringify(v));
    } catch (e) {
      throw new StorageError('quota', 'Opslaan mislukt (opslag vol of geblokkeerd)');
    }
  };

  const summary = (s) => ({
    id: s.id,
    name: `${s.char.first} ${s.char.last}`,
    ageM: s.ageM,
    updatedAt: s.updatedAt,
    createdAt: s.createdAt,
    mode: s.mode,
    difficulty: s.difficulty,
    dead: !!s.dead,
    money: Math.round(s.bank.balance),
    country: s.char.country,
  });

  const api = {
    isMemory: !!backend.memory,
    listSaves() {
      const idx = readJson(K_INDEX, []);
      return Array.isArray(idx) ? idx.sort((a, b) => b.updatedAt - a.updatedAt) : [];
    },
    saveGame(state) {
      state.updatedAt = Date.now();
      state.v = SAVE_VERSION;
      const idx = api.listSaves().filter((e) => e.id !== state.id);
      if (idx.length >= MAX_SAVES) throw new StorageError('full', 'Maximaal aantal savegames bereikt');
      writeJson(K_SAVE + state.id, state);
      idx.push(summary(state));
      writeJson(K_INDEX, idx);
      return state.id;
    },
    loadGame(id) {
      const raw = readJson(K_SAVE + id, null);
      if (!raw) throw new StorageError('missing', 'Savegame niet gevonden');
      const s = migrate(raw);
      const ok = validateSave(s);
      if (!ok.ok) throw new StorageError('corrupt', 'Savegame is beschadigd: ' + ok.why);
      return s;
    },
    deleteSave(id) {
      backend.removeItem(K_SAVE + id);
      writeJson(
        K_INDEX,
        api.listSaves().filter((e) => e.id !== id)
      );
    },
    exportSave(state) {
      const save = deepClone(state);
      const body = JSON.stringify(save);
      return JSON.stringify({
        app: APP_ID,
        format: EXPORT_FORMAT,
        gameVersion: VERSION,
        exportedAt: new Date().toISOString(),
        checksum: hashString(body),
        save,
      });
    },
    // Geeft { state } terug of gooit StorageError met code: parse | notgame | checksum | newer | corrupt | full
    parseImport(text) {
      let data;
      try {
        data = JSON.parse(String(text).trim());
      } catch {
        throw new StorageError('parse', 'Geen geldige JSON');
      }
      if (!data || typeof data !== 'object') throw new StorageError('notgame', 'Geen savegame');
      let save = data;
      if (data.app !== undefined || data.save !== undefined) {
        if (data.app !== APP_ID || !data.save) throw new StorageError('notgame', 'Geen Life Unlocked-savegame');
        if (data.checksum && data.checksum !== hashString(JSON.stringify(data.save))) {
          throw new StorageError('checksum', 'Controlesom klopt niet; bestand is gewijzigd of beschadigd');
        }
        save = data.save;
      }
      try {
        save = migrate(save);
      } catch (e) {
        if (e instanceof SaveVersionError) {
          throw new StorageError(e.message === 'newer' ? 'newer' : 'corrupt', e.message);
        }
        throw new StorageError('corrupt', String(e.message));
      }
      const ok = validateSave(save);
      if (!ok.ok) throw new StorageError('corrupt', 'Ongeldige savegame: ' + ok.why);
      return save;
    },
    // Importeert altijd als nieuwe kopie (overschrijft nooit een bestaande save).
    importSave(text) {
      const save = api.parseImport(text);
      const exists = api.listSaves().some((e) => e.id === save.id);
      if (exists) save.id = uid(createRng());
      save.pending = save.pending || null;
      api.saveGame(save);
      return save;
    },
    getSettings() {
      return { ...DEFAULT_SETTINGS, ...readJson(K_SETTINGS, {}) };
    },
    setSettings(s) {
      writeJson(K_SETTINGS, { ...DEFAULT_SETTINGS, ...s });
    },
    getProfile() {
      return { ...DEFAULT_PROFILE, ...readJson(K_PROFILE, {}) };
    },
    setProfile(p) {
      writeJson(K_PROFILE, p);
    },
    wipeAll() {
      api.listSaves().forEach((e) => backend.removeItem(K_SAVE + e.id));
      backend.removeItem(K_INDEX);
      backend.removeItem(K_PROFILE);
      backend.removeItem(K_SETTINGS);
    },
  };
  return api;
}
