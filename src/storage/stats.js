import { DIFFICULTY_COLORS } from '../engine/constants.js';

const STATS_KEY = 'quiet-lines.stats.v1';
const STATS_VERSION = 2;

export function emptyEntry() {
  return { started: 0, solved: 0, best: 0, lines: 0, balls: 0 };
}

export function emptyStats() {
  return {
    version: STATS_VERSION,
    difficulties: Object.fromEntries(DIFFICULTY_COLORS.map((colors) => [colors, emptyEntry()])),
    lastCompletedAt: null,
  };
}

function storageOrNull(storage) {
  if (storage) return storage;
  try {
    return globalThis.localStorage || null;
  } catch {
    return null;
  }
}

function nonNegative(value) {
  return Number.isInteger(value) && value >= 0 ? value : 0;
}

function normalizeEntry(value) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  return {
    started: nonNegative(source.started),
    solved: nonNegative(source.solved),
    best: nonNegative(source.best),
    lines: nonNegative(source.lines),
    balls: nonNegative(source.balls),
  };
}

function normalizeLast(value) {
  return Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * Accepts the current per-difficulty shape and the first global shape
 * `{best,games,lines,balls}`. Old runs were all seven-colour games, so they
 * migrate into the 7-colour row; no records are invented for 5/6.
 */
export function normalizeStats(value) {
  const stats = emptyStats();
  if (!value || typeof value !== 'object' || Array.isArray(value)) return stats;

  if (value.difficulties && typeof value.difficulties === 'object') {
    for (const colors of DIFFICULTY_COLORS) {
      stats.difficulties[colors] = normalizeEntry(value.difficulties[colors]);
    }
    stats.lastCompletedAt = normalizeLast(value.lastCompletedAt);
    return stats;
  }

  const games = nonNegative(value.games);
  stats.difficulties[7] = {
    started: games,
    solved: games,
    best: nonNegative(value.best),
    lines: nonNegative(value.lines),
    balls: nonNegative(value.balls),
  };
  return stats;
}

export function loadStats(storage) {
  const store = storageOrNull(storage);
  if (!store) return emptyStats();
  try {
    const raw = store.getItem(STATS_KEY);
    return raw ? normalizeStats(JSON.parse(raw)) : emptyStats();
  } catch {
    return emptyStats();
  }
}

function saveStats(stats, storage) {
  const store = storageOrNull(storage);
  if (store) {
    try {
      store.setItem(STATS_KEY, JSON.stringify(stats));
    } catch {
      // Best effort; the in-memory value still drives the UI.
    }
  }
  return stats;
}

function colorsKey(colors) {
  return DIFFICULTY_COLORS.includes(Number(colors)) ? Number(colors) : 7;
}

export function recordStarted(colors, storage) {
  const stats = loadStats(storage);
  const entry = stats.difficulties[colorsKey(colors)];
  entry.started += 1;
  return saveStats(stats, storage);
}

export function recordGame(state, storage) {
  const stats = loadStats(storage);
  const entry = stats.difficulties[colorsKey(state?.colors)];
  entry.solved += 1;
  entry.best = Math.max(entry.best, nonNegative(state?.score));
  entry.lines += nonNegative(state?.lines);
  entry.balls += nonNegative(state?.balls);
  stats.lastCompletedAt = Date.now();
  return saveStats(stats, storage);
}

export function resetStats(storage) {
  return saveStats(emptyStats(), storage);
}

export function bestFor(stats, colors) {
  return stats?.difficulties?.[colorsKey(colors)]?.best || 0;
}

export function totalSolved(stats) {
  return DIFFICULTY_COLORS.reduce(
    (total, colors) => total + (stats?.difficulties?.[colors]?.solved || 0),
    0,
  );
}

export { STATS_KEY, STATS_VERSION };
