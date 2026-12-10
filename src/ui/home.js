import { DIFFICULTY_COLORS } from '../engine/constants.js';
import { plural, t } from '../i18n/index.js';
import { difficultyLabel } from './difficulty.js';
import { formatNumber } from './format.js';

/**
 * Pure Home view model. A saved board is the primary row; the three colour
 * difficulties sit below it. The new-game rows stay single labels: best score
 * lives in the game HUD and the result, not under a menu CTA.
 */
export function homeModel(savedGame) {
  const hasSave = Boolean(savedGame);
  const difficulty = Number(savedGame?.colors) || 7;

  return {
    hasSave,
    continue: hasSave
      ? {
          label: t('home.continue'),
          meta: t('home.continueMeta', {
            difficulty: difficultyLabel(difficulty),
            score: formatNumber(savedGame.score),
            lines: savedGame.lines,
            lineUnit: plural(savedGame.lines, 'lineUnit'),
          }),
        }
      : null,
    difficulties: DIFFICULTY_COLORS.map((colors, index) => ({
      colors,
      index: String(index + 1).padStart(2, '0'),
      label: difficultyLabel(colors),
      primary: !hasSave && index === 0,
    })),
  };
}
