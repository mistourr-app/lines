import { plural, t } from '../i18n/index.js';
import { difficultyLabel } from './difficulty.js';
import { formatNumber } from './format.js';

export function pauseModel(state) {
  const score = Number.isInteger(state?.score) ? state.score : 0;
  const lines = Number.isInteger(state?.lines) ? state.lines : 0;
  return {
    title: t('pause.title'),
    meta: t('pause.meta', {
      difficulty: difficultyLabel(state?.colors || 7),
      score: formatNumber(score),
      lines,
      lineUnit: plural(lines, 'lineUnit'),
    }),
    description: t('pause.description'),
  };
}
