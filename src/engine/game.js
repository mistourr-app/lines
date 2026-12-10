import {
  CELLS,
  COLORS,
  INITIAL_BALLS,
  PHASE,
  REASON,
  SAVE_VERSION,
  SPAWN,
  UNDO_LIMIT,
  scoreForClear,
} from './constants.js';
import {
  clearCellsInPlace,
  emptyCells,
  findRuns,
  hasAnyMove,
  isFull,
  longestRun,
  pathExists,
  reachableFrom,
  unionOfRuns,
} from './board.js';
import { randomInt, randomSeed, shuffleInPlace } from './random.js';

function failure(reason) {
  return { ok: false, reason };
}

function refillBag(state, colors) {
  state.bag = [];
  for (let color = 0; color < colors; color += 1) state.bag.push(color);
  shuffleInPlace(state.bag, state);
}

function drawColor(state, colors) {
  if (state.bag.length === 0) refillBag(state, colors);
  return state.bag.pop();
}

function drawNext(state, colors) {
  return [drawColor(state, colors), drawColor(state, colors), drawColor(state, colors)];
}

function snapshotOf(state) {
  return {
    cells: state.cells.slice(),
    next: state.next.slice(),
    bag: state.bag.slice(),
    rng: state.rng,
    score: state.score,
    lines: state.lines,
    balls: state.balls,
    longest: state.longest,
    moves: state.moves,
  };
}

function cloneSnapshot(snapshot) {
  return {
    cells: snapshot.cells.slice(),
    next: snapshot.next.slice(),
    bag: snapshot.bag.slice(),
    rng: snapshot.rng,
    score: snapshot.score,
    lines: snapshot.lines,
    balls: snapshot.balls,
    longest: snapshot.longest,
    moves: snapshot.moves,
  };
}

export function cloneState(state) {
  return {
    ...state,
    cells: state.cells.slice(),
    next: state.next.slice(),
    bag: state.bag.slice(),
    stack: state.stack.map(cloneSnapshot),
  };
}

function placeInitial(state, colors, count) {
  let lastCells = null;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const cells = Array(CELLS).fill(null);
    for (let i = 0; i < count; i += 1) {
      const empty = emptyCells(cells);
      const index = empty[randomInt(state, empty.length)];
      const color = randomInt(state, colors);
      cells[index] = color;
    }
    lastCells = cells;
    if (findRuns(cells).length === 0) {
      state.cells = cells;
      return;
    }
  }

  // A five-ball opening can only make a run if all five share a colour and a
  // line. Break one ball instead of rejecting a valid seed.
  const cells = lastCells ? lastCells.slice() : Array(CELLS).fill(null);
  const last = cells.reduce((found, color, index) => {
    if (found !== null || color === null) return found;
    return index;
  }, null);
  if (last !== null) {
    for (let step = 1; step < colors; step += 1) {
      cells[last] = (cells[last] + step) % colors;
      if (findRuns(cells).length === 0) break;
    }
  }
  state.cells = cells;
}

export function createGame({
  seed = randomSeed(),
  colors = COLORS,
  initialBalls = INITIAL_BALLS,
} = {}) {
  if (!Number.isInteger(colors) || colors < 2 || colors > COLORS) {
    throw new Error(`colors must be an integer between 2 and ${COLORS}`);
  }
  if (!Number.isInteger(initialBalls) || initialBalls < 0 || initialBalls > CELLS) {
    throw new Error('initialBalls must be a valid cell count');
  }

  const state = {
    version: SAVE_VERSION,
    seed: seed >>> 0,
    rng: seed >>> 0,
    colors,
    cells: Array(CELLS).fill(null),
    next: [],
    bag: [],
    score: 0,
    lines: 0,
    balls: 0,
    longest: 0,
    moves: 0,
    started: false,
    undoLeft: UNDO_LIMIT,
    stack: [],
    phase: PHASE.PLAYING,
    reason: null,
  };

  refillBag(state, colors);
  state.next = drawNext(state, colors);
  placeInitial(state, colors, initialBalls);
  return state;
}

function spawnNext(state) {
  const colors = state.colors || COLORS;
  const spawned = [];
  for (let i = 0; i < SPAWN; i += 1) {
    const empty = emptyCells(state.cells);
    if (empty.length === 0) break;
    const color = state.next[i];
    if (!Number.isInteger(color) || color < 0 || color >= colors) break;
    const index = empty[randomInt(state, empty.length)];
    state.cells[index] = color;
    spawned.push({ index, color });
  }
  // Important: drawNext needs the colour count. Without it an empty bag
  // refills to nothing and the announced queue silently dies.
  state.next = drawNext(state, colors);
  return spawned;
}

function applyClear(state, runs) {
  const cleared = [...unionOfRuns(runs)].sort((a, b) => a - b);
  const count = cleared.length;
  const points = scoreForClear(count);
  clearCellsInPlace(state.cells, cleared);
  state.score += points;
  state.lines += 1;
  state.balls += count;
  state.longest = Math.max(state.longest, longestRun(runs));
  return {
    cleared,
    count,
    points,
    runs: runs.map((run) => ({
      color: run.color,
      length: run.length,
      cells: run.cells.slice(),
      dir: run.dir,
    })),
  };
}

function checkOver(state, event) {
  if (state.phase !== PHASE.PLAYING) {
    event.over = state.phase === PHASE.OVER;
    event.reason = state.reason;
    return;
  }
  if (isFull(state.cells) || !hasAnyMove(state.cells)) {
    state.phase = PHASE.OVER;
    state.reason = isFull(state.cells) ? REASON.FULL : REASON.BLOCKED;
    state.stack = [];
    state.undoLeft = 0;
    event.over = true;
    event.reason = state.reason;
    return;
  }
  event.over = false;
  event.reason = null;
}

/**
 * Move one ball. A clearing move is free: no new balls arrive. A non-clearing
 * move drops the three announced balls and draws the next three colours.
 */
export function move(state, from, to) {
  if (!state || state.phase !== PHASE.PLAYING) return failure('over');
  if (!Number.isInteger(from) || from < 0 || from >= CELLS) return failure('from');
  if (!Number.isInteger(to) || to < 0 || to >= CELLS || from === to) {
    return failure('to');
  }
  if (state.cells[from] === null) return failure('no-ball');
  if (state.cells[to] !== null) return failure('occupied');
  if (!pathExists(state.cells, from, to)) return failure('blocked');

  const working = cloneState(state);
  working.stack = [...working.stack, snapshotOf(state)].slice(-UNDO_LIMIT);
  working.cells[to] = working.cells[from];
  working.cells[from] = null;
  working.started = true;

  let event;
  const playerRuns = findRuns(working.cells);
  if (playerRuns.length > 0) {
    const clear = applyClear(working, playerRuns);
    event = {
      type: 'clear',
      from,
      to,
      fromSpawn: false,
      spawned: [],
      ...clear,
    };
  } else {
    const spawned = spawnNext(working);
    const spawnRuns = findRuns(working.cells);
    if (spawnRuns.length > 0) {
      const clear = applyClear(working, spawnRuns);
      event = {
        type: 'clear',
        from,
        to,
        fromSpawn: true,
        spawned,
        ...clear,
      };
    } else {
      event = { type: 'spawn', from, to, spawned, cleared: [], count: 0, points: 0 };
    }
  }

  working.moves += 1;
  checkOver(working, event);
  return { ok: true, state: working, event };
}

export function undo(state) {
  if (!state || state.phase !== PHASE.PLAYING) return failure('over');
  if (state.undoLeft <= 0 || state.stack.length === 0) return failure('empty');

  const working = cloneState(state);
  const snapshot = working.stack.pop();
  working.cells = snapshot.cells.slice();
  working.next = snapshot.next.slice();
  working.bag = snapshot.bag.slice();
  working.rng = snapshot.rng;
  working.score = snapshot.score;
  working.lines = snapshot.lines;
  working.balls = snapshot.balls;
  working.longest = snapshot.longest;
  working.moves = snapshot.moves;
  working.undoLeft -= 1;
  working.phase = PHASE.PLAYING;
  working.reason = null;
  return {
    ok: true,
    state: working,
    event: { type: 'undo', left: working.undoLeft },
  };
}

export function reachable(state, from) {
  if (!state || !Number.isInteger(from) || state.cells[from] === null) return [];
  return reachableFrom(state.cells, from);
}

export function serializeGame(state) {
  return {
    version: state.version,
    seed: state.seed,
    rng: state.rng,
    colors: state.colors || COLORS,
    cells: state.cells.slice(),
    next: state.next.slice(),
    bag: state.bag.slice(),
    score: state.score,
    lines: state.lines,
    balls: state.balls,
    longest: state.longest,
    moves: state.moves,
    started: state.started === true || state.moves > 0,
    undoLeft: state.undoLeft,
    stack: state.stack.map(cloneSnapshot),
    phase: state.phase,
    reason: state.reason,
  };
}

function isUint32(value) {
  return Number.isInteger(value) && value >= 0 && value <= 0xffffffff;
}

function validColor(value) {
  return Number.isInteger(value) && value >= 0 && value < COLORS;
}

function validCells(cells) {
  return (
    Array.isArray(cells) &&
    cells.length === CELLS &&
    cells.every((cell) => cell === null || validColor(cell))
  );
}

function validSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) return false;
  if (!validCells(snapshot.cells)) return false;
  if (!Array.isArray(snapshot.next) || snapshot.next.length !== SPAWN) return false;
  if (!snapshot.next.every(validColor)) return false;
  if (!Array.isArray(snapshot.bag) || snapshot.bag.length > COLORS) return false;
  if (!snapshot.bag.every(validColor)) return false;
  if (!isUint32(snapshot.rng)) return false;
  for (const key of ['score', 'lines', 'balls', 'longest', 'moves']) {
    if (!Number.isInteger(snapshot[key]) || snapshot[key] < 0) return false;
  }
  return true;
}

export function isValidGameState(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return false;
  if (state.version !== undefined && state.version !== SAVE_VERSION) return false;
  if (!isUint32(state.seed) || !isUint32(state.rng)) return false;
  if (
    state.colors !== undefined &&
    (!Number.isInteger(state.colors) || state.colors < 2 || state.colors > COLORS)
  ) {
    return false;
  }
  if (!validCells(state.cells)) return false;
  if (!Array.isArray(state.next) || state.next.length !== SPAWN) return false;
  if (!state.next.every(validColor)) return false;
  if (!Array.isArray(state.bag) || state.bag.length > COLORS) return false;
  if (!state.bag.every(validColor)) return false;
  for (const key of ['score', 'lines', 'balls', 'longest', 'moves']) {
    if (!Number.isInteger(state[key]) || state[key] < 0) return false;
  }
  if (!Number.isInteger(state.undoLeft) || state.undoLeft < 0 || state.undoLeft > UNDO_LIMIT) {
    return false;
  }
  if (state.started !== undefined && typeof state.started !== 'boolean') return false;
  if (!Array.isArray(state.stack) || state.stack.length > UNDO_LIMIT) return false;
  if (!state.stack.every(validSnapshot)) return false;
  if (![PHASE.PLAYING, PHASE.OVER].includes(state.phase)) return false;
  if (state.reason !== null && ![REASON.FULL, REASON.BLOCKED].includes(state.reason)) {
    return false;
  }
  if (state.phase === PHASE.OVER && state.reason === null) return false;
  return true;
}

export function normalizeGame(state) {
  if (!isValidGameState(state)) return null;
  return {
    version: SAVE_VERSION,
    seed: state.seed >>> 0,
    rng: state.rng >>> 0,
    colors: state.colors || COLORS,
    cells: state.cells.slice(),
    next: state.next.slice(),
    bag: state.bag.slice(),
    score: state.score,
    lines: state.lines,
    balls: state.balls,
    longest: state.longest,
    moves: state.moves,
    started: state.started === true || state.moves > 0,
    undoLeft: state.undoLeft,
    stack: state.stack.map(cloneSnapshot),
    phase: state.phase,
    reason: state.reason,
  };
}

/**
 * Repairs the one known save defect from the first build: a queue with
 * undefined/null entries after an empty bag refill. Only the queue is touched;
 * any other invalid field still rejects the save. This preserves a run that
 * would otherwise be discarded on the next reload.
 */
export function repairGameState(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return null;
  if (!isUint32(state.rng)) return null;
  const copy = { ...state };
  const colors =
    Number.isInteger(copy.colors) && copy.colors >= 2 && copy.colors <= COLORS
      ? copy.colors
      : COLORS;
  copy.colors = colors;
  const queue = Array.isArray(copy.next) ? copy.next : [];
  copy.next = [0, 1, 2].map((_, index) => {
    const value = queue[index];
    return validColor(value) && value < colors ? value : randomInt(copy, colors);
  });
  return isValidGameState(copy) ? normalizeGame(copy) : null;
}
