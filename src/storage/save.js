import { PHASE, SAVE_VERSION } from '../engine/constants.js';
import {
  isValidGameState,
  normalizeGame,
  repairGameState,
  serializeGame,
} from '../engine/game.js';

const SAVE_KEY = 'quiet-lines.save.v1';

function storageOrNull(storage) {
  if (storage) return storage;
  try {
    return globalThis.localStorage || null;
  } catch {
    return null;
  }
}

export function saveGame(state, storage) {
  if (!state || state.phase !== PHASE.PLAYING || !isValidGameState(state)) return false;
  const store = storageOrNull(storage);
  if (!store) return false;
  try {
    store.setItem(
      SAVE_KEY,
      JSON.stringify({
        v: SAVE_VERSION,
        savedAt: Date.now(),
        state: serializeGame(state),
      }),
    );
    return true;
  } catch {
    return false;
  }
}

export function loadGame(storage) {
  const store = storageOrNull(storage);
  if (!store) return null;
  try {
    const text = store.getItem(SAVE_KEY);
    if (!text) return null;
    const payload = JSON.parse(text);
    if (!payload || payload.v !== SAVE_VERSION) {
      store.removeItem(SAVE_KEY);
      return null;
    }
    const state = normalizeGame(payload.state) || repairGameState(payload.state);
    if (!state || state.phase !== PHASE.PLAYING) {
      store.removeItem(SAVE_KEY);
      return null;
    }
    return state;
  } catch {
    try {
      store.removeItem(SAVE_KEY);
    } catch {
      // Best effort.
    }
    return null;
  }
}

export function clearGame(storage) {
  const store = storageOrNull(storage);
  if (!store) return;
  try {
    store.removeItem(SAVE_KEY);
  } catch {
    // Best effort.
  }
}

export { SAVE_KEY, SAVE_VERSION };
