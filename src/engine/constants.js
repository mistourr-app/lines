export const COLS = 9;
export const ROWS = 9;
export const CELLS = COLS * ROWS;

export const COLORS = 7;
export const DIFFICULTY_COLORS = Object.freeze([5, 6, 7]);
export const SPAWN = 3;
export const MIN_LINE = 5;
export const INITIAL_BALLS = 5;
export const UNDO_LIMIT = 3;

export const PHASE = Object.freeze({
  PLAYING: 'playing',
  OVER: 'over',
});

export const REASON = Object.freeze({
  FULL: 'full',
  BLOCKED: 'blocked',
});

export const SAVE_VERSION = 1;

/** Seven quiet placeholder colours. The owner supplies the final ball art. */
export const COLOR_NAMES = Object.freeze([
  'blue',
  'green',
  'ochre',
  'brick',
  'plum',
  'teal',
  'stone',
]);

/** Non-colour marks keep the seven balls distinguishable without hue alone. */
export const BALL_MARKS = Object.freeze(['•', '○', '+', '×', '△', '□', '—']);

/** Classic Lines 98 table: 5→10, 6→12, 7→18, 8→28, 9→42. */
export const SCORE_TABLE = Object.freeze({
  5: 10,
  6: 12,
  7: 18,
  8: 28,
  9: 42,
});

export const DIRECTIONS = Object.freeze([
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
]);

export function scoreForClear(count) {
  if (!Number.isInteger(count) || count < MIN_LINE) return 0;
  if (count <= 9) return SCORE_TABLE[count];
  return SCORE_TABLE[9] + (count - 9) * 14;
}
