/**
 * Calendar-driven seasonal themes (America/New_York).
 * Christmas → New Year → Winter, then back to the default brand.
 */

import { syncChristmasDecorations } from './christmasDecor.js';

export const SEASONAL_THEME_IDS = Object.freeze({
  CHRISTMAS: 'christmas',
  NEW_YEAR: 'new-year',
  WINTER: 'winter'
});

export const SEASONAL_THEME_CLASSES = Object.freeze({
  [SEASONAL_THEME_IDS.CHRISTMAS]: 'season-christmas',
  [SEASONAL_THEME_IDS.NEW_YEAR]: 'season-new-year',
  [SEASONAL_THEME_IDS.WINTER]: 'season-winter'
});

const ALL_SEASON_CLASSES = Object.values(SEASONAL_THEME_CLASSES);

/**
 * Eastern calendar month/day/year for theme windows.
 * @param {Date} [date]
 * @returns {{ year: number, month: number, day: number }}
 */
export function getEasternDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric'
  }).formatToParts(date);

  const lookup = Object.fromEntries(
    parts.filter((p) => p.type !== 'literal').map((p) => [p.type, p.value])
  );

  return {
    year: Number(lookup.year),
    month: Number(lookup.month),
    day: Number(lookup.day)
  };
}

/**
 * Resolve the active seasonal theme for a given instant.
 * Windows (Eastern):
 * - Christmas: Dec 1 – Dec 30
 * - New Year: Dec 31 – Jan 2
 * - Winter: Jan 3 – Mar 19
 * @param {Date} [date]
 * @returns {'christmas'|'new-year'|'winter'|null}
 */
export function getSeasonalTheme(date = new Date()) {
  const { month, day } = getEasternDateParts(date);

  if (month === 12 && day >= 1 && day <= 30) return SEASONAL_THEME_IDS.CHRISTMAS;
  if ((month === 12 && day === 31) || (month === 1 && day <= 2)) {
    return SEASONAL_THEME_IDS.NEW_YEAR;
  }
  if ((month === 1 && day >= 3) || month === 2 || (month === 3 && day <= 19)) {
    return SEASONAL_THEME_IDS.WINTER;
  }

  return null;
}

/**
 * Human-readable label for UI chrome.
 * @param {'christmas'|'new-year'|'winter'|null} theme
 * @returns {string|null}
 */
export function getSeasonalThemeLabel(theme) {
  switch (theme) {
    case SEASONAL_THEME_IDS.CHRISTMAS:
      return 'Christmas';
    case SEASONAL_THEME_IDS.NEW_YEAR:
      return "New Year's";
    case SEASONAL_THEME_IDS.WINTER:
      return 'Winter';
    default:
      return null;
  }
}

/**
 * Apply or clear seasonal body classes. Tribute themes can still layer on top.
 * @param {HTMLElement} [root]
 * @param {Date} [date]
 * @returns {'christmas'|'new-year'|'winter'|null}
 */
export function applySeasonalTheme(root = document.body, date = new Date()) {
  const theme = getSeasonalTheme(date);
  const nextClass = theme ? SEASONAL_THEME_CLASSES[theme] : null;

  ALL_SEASON_CLASSES.forEach((className) => {
    root.classList.toggle(className, className === nextClass);
  });

  if (root.dataset) {
    if (theme) root.dataset.season = theme;
    else delete root.dataset.season;
  }

  syncChristmasDecorations(root, theme);

  return theme;
}
