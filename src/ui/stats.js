import { DIFFICULTY_COLORS } from '../engine/constants.js';
import { formatDate, t } from '../i18n/index.js';
import { totalSolved } from '../storage/stats.js';
import { difficultyLabel } from './difficulty.js';
import { formatNumber } from './format.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * Statistics sheet: started / solved / best score per colour difficulty.
 * Deliberately has no time column — A Quiet Lines has no clock.
 */
export function renderStats(mount, stats) {
  const wrapper = el('div', 'stats');
  const table = el('table', 'stats__table');
  const caption = el('caption', 'sr-only', t('stats.tableAria'));
  table.append(caption);

  const thead = el('thead');
  const headRow = el('tr');
  for (const [label, className] of [
    [t('home.chooseDifficulty'), ''],
    [t('stats.started'), 'stats__num'],
    [t('stats.solved'), 'stats__num'],
    [t('stats.best'), 'stats__num stats__best'],
  ]) {
    const th = el('th', className, label);
    th.scope = 'col';
    headRow.append(th);
  }
  thead.append(headRow);
  table.append(thead);

  const tbody = el('tbody');
  for (const colors of DIFFICULTY_COLORS) {
    const entry = stats?.difficulties?.[colors] || {};
    const row = el('tr');
    const rowHead = el('th', 'stats__diff', difficultyLabel(colors));
    rowHead.scope = 'row';
    const started = el('td', 'stats__num', String(entry.started || 0));
    const solved = el('td', 'stats__num', String(entry.solved || 0));
    const best = el(
      'td',
      'stats__num stats__best',
      entry.best > 0 ? formatNumber(entry.best) : t('stats.noBest'),
    );
    started.setAttribute(
      'aria-label',
      t('stats.startedAria', { difficulty: difficultyLabel(colors), count: entry.started || 0 }),
    );
    solved.setAttribute(
      'aria-label',
      t('stats.solvedAria', { difficulty: difficultyLabel(colors), count: entry.solved || 0 }),
    );
    best.setAttribute(
      'aria-label',
      entry.best > 0
        ? t('stats.bestAria', {
            difficulty: difficultyLabel(colors),
            score: formatNumber(entry.best),
          })
        : t('stats.noBestAria', { difficulty: difficultyLabel(colors) }),
    );
    row.append(rowHead, started, solved, best);
    tbody.append(row);
  }
  table.append(tbody);
  wrapper.append(table);

  if (totalSolved(stats) === 0) {
    const empty = el('p', 'stats__empty');
    empty.append(el('strong', '', t('stats.emptyTitle')));
    empty.append(el('span', '', t('stats.emptyBody')));
    wrapper.append(empty);
  }

  if (stats?.lastCompletedAt) {
    wrapper.append(
      el('p', 'stats__last', `${t('stats.last')} · ${formatDate(stats.lastCompletedAt)}`),
    );
  }

  mount.replaceChildren(wrapper);
}
