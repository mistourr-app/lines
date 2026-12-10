const SETTINGS_KEY = 'quiet-lines.settings.v1';

export const DEFAULT_SETTINGS = Object.freeze({
  theme: 'system',
  reduceMotion: 'system',
  sound: true,
  haptics: true,
  volume: 80,
  lang: 'en',
});

const THEMES = new Set(['system', 'light', 'dark']);
const MOTIONS = new Set(['system', 'on', 'off']);
const LANGUAGES = new Set(['en', 'ru']);

function storageOrNull(storage) {
  if (storage) return storage;
  try {
    return globalThis.localStorage || null;
  } catch {
    return null;
  }
}

function bool(value, fallback) {
  return typeof value === 'boolean' ? value : fallback;
}

export function normalizeSettings(value) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const volume = Number(source.volume);
  return {
    theme: THEMES.has(source.theme) ? source.theme : DEFAULT_SETTINGS.theme,
    reduceMotion: MOTIONS.has(source.reduceMotion)
      ? source.reduceMotion
      : DEFAULT_SETTINGS.reduceMotion,
    sound: bool(source.sound, DEFAULT_SETTINGS.sound),
    haptics: bool(source.haptics, DEFAULT_SETTINGS.haptics),
    volume:
      Number.isFinite(volume) && volume >= 0 && volume <= 100
        ? Math.round(volume)
        : DEFAULT_SETTINGS.volume,
    lang: LANGUAGES.has(source.lang) ? source.lang : DEFAULT_SETTINGS.lang,
  };
}

export function loadSettings(storage) {
  const store = storageOrNull(storage);
  if (!store) return { ...DEFAULT_SETTINGS };
  try {
    const raw = store.getItem(SETTINGS_KEY);
    return raw ? normalizeSettings(JSON.parse(raw)) : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(patch, storage) {
  const next = normalizeSettings({ ...loadSettings(storage), ...(patch || {}) });
  const store = storageOrNull(storage);
  if (store) {
    try {
      store.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch {
      // Private mode, quota or a disabled store: keep the in-memory value.
    }
  }
  return next;
}

export { SETTINGS_KEY };
