import { describe, expect, it } from 'vitest';

import { DEFAULTS, buildUrlSearch, parseUrlState, type UrlState } from './url-state';

const state = (overrides: Partial<UrlState> = {}): UrlState => ({
  lang: DEFAULTS.lang,
  year: DEFAULTS.year,
  mode: DEFAULTS.mode,
  period: DEFAULTS.period,
  amount: DEFAULTS.amount,
  dependents: DEFAULTS.dependents,
  book: DEFAULTS.book,
  pension: DEFAULTS.pension,
  disability: DEFAULTS.disability,
  repressed: DEFAULTS.repressed,
  ...overrides,
});

describe('parseUrlState', () => {
  it('opens a clean URL on the current default year', () => {
    expect(parseUrlState('').year).toBe(2027);
  });

  it('keeps the current year for a language-only link', () => {
    expect(parseUrlState('?lang=ru').year).toBe(2027);
  });

  it('reads a link shared before 2027 (no year, with a calculation) as 2026', () => {
    expect(parseUrlState('?salary=2000').year).toBe(2026);
    expect(parseUrlState('?lang=en&mode=net&deps=2').year).toBe(2026);
  });

  it('respects an explicit year and falls back on an unsupported one', () => {
    expect(parseUrlState('?salary=2000&year=2025').year).toBe(2025);
    expect(parseUrlState('?salary=2000&year=2027').year).toBe(2027);
    expect(parseUrlState('?year=1999').year).toBe(2027);
  });
});

describe('buildUrlSearch', () => {
  it('keeps the URL clean for the default state', () => {
    expect(buildUrlSearch(state())).toBe('');
    expect(buildUrlSearch(state({ lang: 'ru' }))).toBe('lang=ru');
  });

  it('writes the year whenever the link carries a calculation', () => {
    expect(buildUrlSearch(state({ amount: 2000 }))).toBe('salary=2000&year=2027');
    expect(buildUrlSearch(state({ year: 2026 }))).toBe('year=2026');
  });

  it('round-trips through parseUrlState', () => {
    const s = state({ lang: 'en', year: 2026, mode: 'net', amount: 1800, dependents: 2, book: false });
    expect(parseUrlState(`?${buildUrlSearch(s)}`)).toEqual(s);
    const current = state({ amount: 3000, pension: 'old_age' });
    expect(parseUrlState(`?${buildUrlSearch(current)}`)).toEqual(current);
  });
});
