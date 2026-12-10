import { formatDate as formatLocaleDate, getLocale } from '../i18n/index.js';

/**
 * Thousands are grouped with a comma in English and a narrow no-break space in
 * Russian, matching the normal typography of each locale.
 * @param {number | string} value
 * @param {string} [locale]
 */
export function formatNumber(value, locale = getLocale()) {
  const number = Number(value) || 0;
  const text = String(number).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return locale === 'ru' ? text.replace(/,/g, '\u00A0') : text;
}

/**
 * Locale-aware short date, shared with the statistics sheet.
 * @param {number} epochMs
 * @param {string} [locale]
 */
export function formatDate(epochMs, locale = getLocale()) {
  return formatLocaleDate(epochMs, locale);
}

