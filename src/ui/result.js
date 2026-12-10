import { REASON } from '../engine/constants.js';
import { t } from '../i18n/index.js';
import { bestFor } from '../storage/stats.js';
import { formatNumber } from './format.js';

export function resultModel(state, stats) {
  const score = Number.isInteger(state?.score) ? state.score : 0;
  const previousBest = bestFor(stats, state?.colors || 7);
  const best = Math.max(previousBest, score);
  const isBest = score > previousBest;
  const full = state?.reason === REASON.FULL;
  const reason = t(full ? 'result.reasonFull' : 'result.reasonBlocked');
  const ending = t(full ? 'result.endingFull' : 'result.endingBlocked');

  return {
    kicker: isBest ? t('result.kickerNew', { reason }) : reason,
    title: t('result.title'),
    text: `${t(isBest ? 'result.textNewBest' : 'result.textBest', {
      score: formatNumber(score),
      best: formatNumber(best),
    })} ${ending}`,
    stats: [
      { label: t('result.score'), value: formatNumber(score) },
      { label: t('result.lines'), value: formatNumber(state?.lines || 0) },
      { label: t('result.balls'), value: formatNumber(state?.balls || 0) },
    ],
    best: t('result.best', { best: formatNumber(best) }),
    isBest,
  };
}
