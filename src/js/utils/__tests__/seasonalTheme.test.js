import { describe, expect, it } from 'vitest';
import {
  applySeasonalTheme,
  getEasternDateParts,
  getSeasonalTheme,
  getSeasonalThemeLabel,
  SEASONAL_THEME_IDS
} from '../seasonalTheme.js';

describe('getEasternDateParts', () => {
  it('reads calendar parts in America/New_York', () => {
    // 2026-12-17 18:00 UTC is still Dec 17 Eastern
    const parts = getEasternDateParts(new Date('2026-12-17T18:00:00Z'));
    expect(parts).toEqual({ year: 2026, month: 12, day: 17 });
  });
});

describe('getSeasonalTheme', () => {
  it('uses Christmas through December 30', () => {
    expect(getSeasonalTheme(new Date('2026-12-01T15:00:00Z'))).toBe(SEASONAL_THEME_IDS.CHRISTMAS);
    expect(getSeasonalTheme(new Date('2026-12-17T18:00:00Z'))).toBe(SEASONAL_THEME_IDS.CHRISTMAS);
    expect(getSeasonalTheme(new Date('2026-12-30T18:00:00Z'))).toBe(SEASONAL_THEME_IDS.CHRISTMAS);
  });

  it('switches to New Year from Dec 31 through Jan 2', () => {
    expect(getSeasonalTheme(new Date('2026-12-31T18:00:00Z'))).toBe(SEASONAL_THEME_IDS.NEW_YEAR);
    expect(getSeasonalTheme(new Date('2027-01-01T15:00:00Z'))).toBe(SEASONAL_THEME_IDS.NEW_YEAR);
    expect(getSeasonalTheme(new Date('2027-01-02T18:00:00Z'))).toBe(SEASONAL_THEME_IDS.NEW_YEAR);
  });

  it('uses Winter from Jan 3 through Mar 19', () => {
    expect(getSeasonalTheme(new Date('2027-01-03T15:00:00Z'))).toBe(SEASONAL_THEME_IDS.WINTER);
    expect(getSeasonalTheme(new Date('2027-02-14T18:00:00Z'))).toBe(SEASONAL_THEME_IDS.WINTER);
    expect(getSeasonalTheme(new Date('2027-03-19T18:00:00Z'))).toBe(SEASONAL_THEME_IDS.WINTER);
  });

  it('clears after winter ends', () => {
    expect(getSeasonalTheme(new Date('2027-03-20T15:00:00Z'))).toBeNull();
    expect(getSeasonalTheme(new Date('2027-07-04T15:00:00Z'))).toBeNull();
  });
});

describe('getSeasonalThemeLabel', () => {
  it('labels known seasons', () => {
    expect(getSeasonalThemeLabel(SEASONAL_THEME_IDS.CHRISTMAS)).toBe('Christmas');
    expect(getSeasonalThemeLabel(SEASONAL_THEME_IDS.NEW_YEAR)).toBe("New Year's");
    expect(getSeasonalThemeLabel(SEASONAL_THEME_IDS.WINTER)).toBe('Winter');
    expect(getSeasonalThemeLabel(null)).toBeNull();
  });
});

describe('applySeasonalTheme', () => {
  it('toggles a single season class on the root', () => {
    const root = document.createElement('div');
    applySeasonalTheme(root, new Date('2026-12-17T18:00:00Z'));
    expect(root.classList.contains('season-christmas')).toBe(true);
    expect(root.classList.contains('season-new-year')).toBe(false);
    expect(root.dataset.season).toBe('christmas');
    expect(root.querySelector('#christmas-scene')).not.toBeNull();
    expect(root.querySelectorAll('.christmas-flake').length).toBeGreaterThan(20);
    expect(root.querySelector('.christmas-flake')?.textContent).toBe('');

    applySeasonalTheme(root, new Date('2027-01-01T15:00:00Z'));
    expect(root.classList.contains('season-christmas')).toBe(false);
    expect(root.classList.contains('season-new-year')).toBe(true);
    expect(root.dataset.season).toBe('new-year');
    expect(root.querySelector('#christmas-scene')).toBeNull();

    applySeasonalTheme(root, new Date('2027-06-01T15:00:00Z'));
    expect(root.className).toBe('');
    expect(root.dataset.season).toBeUndefined();
  });
});
