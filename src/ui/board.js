import {
  BALL_MARKS,
  CELLS,
  COLOR_NAMES,
  COLS,
  ROWS,
} from '../engine/constants.js';
import { colOf, rowOf } from '../engine/board.js';
import { t } from '../i18n/index.js';

function ballElement(color) {
  const ball = document.createElement('span');
  ball.className = `lines-ball lines-ball--${color}`;
  ball.setAttribute('aria-hidden', 'true');
  ball.setAttribute('data-ds-animate', '');
  const mark = document.createElement('span');
  mark.className = 'lines-ball__mark';
  mark.textContent = BALL_MARKS[color];
  ball.append(mark);
  return ball;
}

/**
 * The 9x9 board is built once. Renders only state classes and ball nodes, so
 * focus and the DOM stay stable while the engine replaces the board array.
 */
export function createBoard({ mount, onActivate }) {
  mount.innerHTML = '';
  mount.setAttribute('role', 'grid');
  mount.setAttribute('aria-rowcount', String(ROWS));
  mount.setAttribute('aria-colcount', String(COLS));
  mount.setAttribute('data-ds-cols', String(COLS));
  mount.setAttribute('data-ds-separators', 'gap');
  mount.style.setProperty('--ds-grid-cols', String(COLS));
  mount.style.setProperty('--ds-grid-rows', String(ROWS));

  function relabel() {
    mount.setAttribute('aria-label', t('board.label'));
  }

  relabel();

  const cells = [];
  const rendered = new Array(CELLS).fill(undefined);
  const fx = document.createElement('div');
  fx.className = 'lines-fx';
  fx.setAttribute('aria-hidden', 'true');

  for (let index = 0; index < CELLS; index += 1) {
    const cell = document.createElement('div');
    cell.className = 'ds-cell lines-cell';
    cell.setAttribute('role', 'gridcell');
    cell.setAttribute('aria-rowindex', String(rowOf(index) + 1));
    cell.setAttribute('aria-colindex', String(colOf(index) + 1));
    cell.setAttribute('data-ds-animate', '');
    cell.dataset.index = String(index);
    cell.addEventListener('click', () => onActivate(index));
    mount.append(cell);
    cells.push(cell);
  }
  mount.append(fx);

  // The DS behaviour script may have initialised before this dynamic grid.
  if (globalThis.QuietGrid && typeof globalThis.QuietGrid.initGrid === 'function') {
    globalThis.QuietGrid.initGrid(mount);
  }

  function setBall(index, color) {
    const cell = cells[index];
    cell.replaceChildren();
    if (color !== null) cell.append(ballElement(color));
    rendered[index] = color;
  }

  function labelFor(index, cells, view) {
    const ball = cells[index];
    const base = t('board.row', { row: rowOf(index) + 1, col: colOf(index) + 1 });
    if (ball !== null) {
      const colour = t(`colours.${COLOR_NAMES[ball]}`);
      return t(view.selected === index ? 'board.ballSelected' : 'board.ball', {
        base,
        colour,
      });
    }
    if (view.reachable && view.reachable.has(index)) {
      return t('board.reachable', { base });
    }
    return t('board.empty', { base });
  }

  function render(state, view = {}) {
    const selected = Number.isInteger(view.selected) ? view.selected : null;
    const reachable = view.reachable instanceof Set ? view.reachable : new Set();
    const dropped = view.dropped instanceof Set ? view.dropped : new Set();
    const cleared = view.cleared instanceof Set ? view.cleared : new Set();
    const highlight = view.highlight instanceof Set ? view.highlight : new Set();
    const source = Array.isArray(view.cells) ? view.cells : state.cells;
    const hidden = Number.isInteger(view.hiddenBall) ? view.hiddenBall : null;
    const lastMove = view.lastMove || null;

    for (let index = 0; index < CELLS; index += 1) {
      const color = source[index];
      if (rendered[index] !== color) setBall(index, color);
      const cell = cells[index];
      cell.classList.toggle('has-ball', color !== null);
      cell.classList.toggle('is-selected', selected === index);
      cell.classList.toggle('is-reachable', color === null && reachable.has(index));
      cell.classList.toggle('is-dropped', dropped.has(index));
      cell.classList.toggle('is-cleared', cleared.has(index));
      cell.classList.toggle('is-clearing', highlight.has(index));
      cell.classList.toggle('is-hidden-ball', hidden === index);
      cell.classList.toggle(
        'is-last',
        Boolean(lastMove && (lastMove.from === index || lastMove.to === index)),
      );
      cell.setAttribute('aria-label', labelFor(index, source, { selected, reachable }));
      if (selected === index) cell.setAttribute('aria-selected', 'true');
      else cell.removeAttribute('aria-selected');
    }
  }

  function focus(index) {
    const cell = cells[index];
    if (cell) cell.focus({ preventScroll: true });
  }

  return {
    mount,
    cells,
    fx,
    render,
    relabel,
    focus,
    cell: (index) => cells[index],
  };
}
