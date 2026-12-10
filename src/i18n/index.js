/**
 * A Quiet Lines — UI dictionary.
 *
 * English is the primary locale; Russian is the second. The API mirrors the
 * other Studio games: initI18n, getLocale, t, hasTranslation, plural and
 * formatDate. Missing keys return the key itself so QA sees the gap.
 */

import en, { BRAND } from './en.js';
import ru from './ru.js';

export const DEFAULT_LOCALE = 'en';
export const LOCALES = Object.freeze(['en', 'ru']);

const DICTIONARIES = Object.freeze({ en, ru });

let activeLocale = DEFAULT_LOCALE;
let dictionary = en;

/**
 * Reduce a BCP 47 tag to a supported locale, falling back to English.
 * @param {string} locale
 */
export function normalizeLocale(locale) {
  const base = String(locale || '')
    .toLowerCase()
    .replace('_', '-')
    .split('-')[0];
  return DICTIONARIES[base] ? base : DEFAULT_LOCALE;
}

/**
 * @param {string} [locale]
 * @returns {'en' | 'ru'}
 */
export function initI18n(locale = DEFAULT_LOCALE) {
  activeLocale = normalizeLocale(locale);
  dictionary = DICTIONARIES[activeLocale];
  return activeLocale;
}

export function getLocale() {
  return activeLocale;
}

const LEGAL_PAGES = new Set(['credits', 'privacy']);

/**
 * URL of a public legal page for a locale. The English documents are primary
 * (`credits.html`, `privacy.html`); Russian uses the `.ru.html` translations.
 * @param {'credits' | 'privacy'} page
 * @param {string} [locale]
 */
export function legalUrl(page, locale = activeLocale) {
  if (!LEGAL_PAGES.has(page)) throw new Error(`Unknown legal page: ${page}`);
  const suffix = normalizeLocale(locale) === 'ru' ? '.ru' : '';
  return `./${page}${suffix}.html`;
}

export function getDictionary(locale = activeLocale) {
  return DICTIONARIES[normalizeLocale(locale)];
}

function resolve(object, path) {
  if (!object || !path) return undefined;
  const parts = String(path).split('.');
  let cursor = object;
  for (const part of parts) {
    if (cursor === null || typeof cursor !== 'object') return undefined;
    cursor = cursor[part];
  }
  return cursor;
}

function interpolate(template, params) {
  if (!params) return template;
  return String(template).replace(/\{\{?\s*([a-zA-Z0-9_]+)\s*\}?\}/g, (match, key) => {
    const value = params[key];
    return value === undefined || value === null ? match : String(value);
  });
}

/**
 * Translate a dotted key. Missing keys return the key itself.
 * @param {string} key
 * @param {Record<string, unknown>} [params]
 */
export function t(key, params = {}) {
  const value = resolve(dictionary, key);
  if (typeof value === 'string') return interpolate(value, params);
  return String(key);
}

export function hasTranslation(key) {
  return typeof resolve(dictionary, key) === 'string';
}

/**
 * @param {number} count
 * @param {string | Record<string, string>} forms Dictionary key with plural forms, or the forms object.
 * @param {string} [locale]
 */
export function plural(count, forms, locale = activeLocale) {
  const resolvedLocale = normalizeLocale(locale);
  const table =
    typeof forms === 'string'
      ? resolve(DICTIONARIES[resolvedLocale], forms)
      : forms;
  if (!table || typeof table !== 'object') return '';
  const type = pluralType(count, resolvedLocale);
  const value = table[type] ?? table.other ?? table.many ?? table.one;
  return value === undefined ? '' : String(value);
}

/**
 * @param {number} count
 * @param {string} [locale]
 */
export function pluralType(count, locale = activeLocale) {
  const safe = Number.isFinite(Number(count)) ? Math.abs(Number(count)) : 0;
  try {
    return new Intl.PluralRules(normalizeLocale(locale)).select(safe);
  } catch {
    return safe === 1 ? 'one' : 'other';
  }
}

/**
 * @param {number} epochMs
 * @param {string} [locale]
 */
export function formatDate(epochMs, locale = activeLocale) {
  if (!epochMs) return '—';
  const tag = normalizeLocale(locale);
  try {
    return new Intl.DateTimeFormat(tag, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(epochMs));
  } catch {
    return new Date(epochMs).toISOString().slice(0, 10);
  }
}

export { BRAND };
