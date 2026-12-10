import { t } from '../i18n/index.js';

export function isDifficulty(colors) {
  return [5, 6, 7].includes(Number(colors));
}

export function difficultyLabel(colors) {
  return t(`difficulties.${Number(colors) || 7}`);
}
