import {
  CELLS,
  COLS,
  MIN_LINE,
  ROWS,
  COLORS,
  DIRECTIONS,
} from './constants.js';

export function inBounds(row, col) {
  return row >= 0 && row < ROWS && col >= 0 && col < COLS;
}

export function indexOf(row, col) {
  return row * COLS + col;
}

export function rowOf(index) {
  return Math.floor(index / COLS);
}

export function colOf(index) {
  return index % COLS;
}

export function isEmpty(cells, index) {
  return Number.isInteger(index) && index >= 0 && index < CELLS && cells[index] === null;
}

export function isFull(cells) {
  return cells.every((cell) => cell !== null);
}

export function emptyCells(cells) {
  const out = [];
  for (let i = 0; i < CELLS; i += 1) {
    if (cells[i] === null) out.push(i);
  }
  return out;
}

export function neighbours(index) {
  const row = rowOf(index);
  const col = colOf(index);
  const out = [];
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const nextRow = row + dr;
    const nextCol = col + dc;
    if (inBounds(nextRow, nextCol)) out.push(indexOf(nextRow, nextCol));
  }
  return out;
}

/**
 * Every empty square reachable from `from` by orthogonal steps through empty
 * squares. The source square may hold a ball; it is only the start of the walk.
 */
export function reachableFrom(cells, from) {
  if (!Number.isInteger(from) || from < 0 || from >= CELLS) return [];
  const seen = new Set();
  const queue = [from];
  const result = [];
  for (let head = 0; head < queue.length; head += 1) {
    const index = queue[head];
    for (const neighbour of neighbours(index)) {
      if (seen.has(neighbour) || cells[neighbour] !== null) continue;
      seen.add(neighbour);
      result.push(neighbour);
      queue.push(neighbour);
    }
  }
  return result.sort((a, b) => a - b);
}

export function pathExists(cells, from, to) {
  if (!isEmpty(cells, to)) return false;
  return shortestPath(cells, from, to) !== null;
}

/**
 * Shortest orthogonal path from a ball to an empty destination, through empty
 * cells only. Includes both endpoints; null when no path exists.
 */
export function shortestPath(cells, from, to) {
  if (!Number.isInteger(from) || !Number.isInteger(to)) return null;
  if (cells[from] === null || !isEmpty(cells, to)) return null;
  if (from === to) return [from];

  const parent = new Map();
  parent.set(from, null);
  const queue = [from];
  for (let head = 0; head < queue.length; head += 1) {
    const index = queue[head];
    for (const neighbour of neighbours(index)) {
      if (parent.has(neighbour) || cells[neighbour] !== null) continue;
      parent.set(neighbour, index);
      if (neighbour === to) {
        const path = [];
        let cursor = to;
        while (cursor !== null) {
          path.push(cursor);
          cursor = parent.get(cursor);
        }
        return path.reverse();
      }
      queue.push(neighbour);
    }
  }
  return null;
}

/** A move exists while some ball has at least one orthogonally empty neighbour. */
export function hasAnyMove(cells) {
  for (let i = 0; i < CELLS; i += 1) {
    if (cells[i] === null) continue;
    for (const neighbour of neighbours(i)) {
      if (cells[neighbour] === null) return true;
    }
  }
  return false;
}

/**
 * All maximal same-colour straight runs of at least five balls. A run is
 * recorded once, from its first cell in the scan direction, so a six-ball line
 * does not also appear as a five-ball line.
 *
 * Returned cells are indices. `dir` is [rowDelta, colDelta].
 */
export function findRuns(cells) {
  const runs = [];
  for (let index = 0; index < CELLS; index += 1) {
    const color = cells[index];
    if (color === null || color < 0 || color >= COLORS) continue;
    const row = rowOf(index);
    const col = colOf(index);
    for (const [dr, dc] of DIRECTIONS) {
      const prevRow = row - dr;
      const prevCol = col - dc;
      if (inBounds(prevRow, prevCol) && cells[indexOf(prevRow, prevCol)] === color) {
        continue;
      }
      const run = [index];
      let nextRow = row + dr;
      let nextCol = col + dc;
      while (inBounds(nextRow, nextCol)) {
        const next = indexOf(nextRow, nextCol);
        if (cells[next] !== color) break;
        run.push(next);
        nextRow += dr;
        nextCol += dc;
      }
      if (run.length >= MIN_LINE) {
        runs.push({ color, length: run.length, cells: run, dir: [dr, dc] });
      }
    }
  }
  return runs;
}

export function unionOfRuns(runs) {
  const out = new Set();
  for (const run of runs) {
    for (const index of run.cells) out.add(index);
  }
  return out;
}

export function longestRun(runs) {
  return runs.reduce((longest, run) => Math.max(longest, run.length), 0);
}

export function clearCellsInPlace(cells, indices) {
  for (const index of indices) cells[index] = null;
}

export function sameCells(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  return a.every((value, index) => value === b[index]);
}
