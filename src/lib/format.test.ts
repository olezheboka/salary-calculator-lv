import { describe, expect, it } from 'vitest';

import { formatAmountInput, formatForCopy, formatPercent, parseAmount } from './format';

describe('parseAmount', () => {
  it('reads a decimal comma and ignores spaces', () => {
    expect(parseAmount('1 500,50')).toBe(1500.5);
    expect(parseAmount('1500.5')).toBe(1500.5);
  });

  it('returns 0 for empty or unreadable input', () => {
    expect(parseAmount('')).toBe(0);
    expect(parseAmount('abc')).toBe(0);
  });

  it('keeps the amount inside the allowed range', () => {
    expect(parseAmount('-5')).toBe(0);
    expect(parseAmount('99999999999')).toBe(1e9);
  });
});

describe('formatAmountInput', () => {
  it('writes whole amounts without decimals and others with a comma', () => {
    expect(formatAmountInput(1500)).toBe('1500');
    expect(formatAmountInput(1429.56)).toBe('1429,56');
    expect(formatAmountInput(0.1 + 0.2)).toBe('0,3');
  });
});

describe('formatForCopy', () => {
  it('gives a bare number with a decimal comma', () => {
    expect(formatForCopy(1145.51)).toBe('1145,51');
    expect(formatForCopy(13746.12)).toBe('13746,12');
    expect(formatForCopy(820)).toBe('820,00');
  });
});

describe('formatPercent', () => {
  it('formats a share in the language of the interface', () => {
    expect(formatPercent(0.105, 'lv')).toBe('10,5\u00a0%');
    expect(formatPercent(0.0925, 'ru', 2)).toBe('9,25\u00a0%');
    expect(formatPercent(0.2359, 'en', 2)).toBe('23.59\u00a0%');
  });
});
