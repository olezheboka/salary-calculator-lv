import { describe, expect, it } from 'vitest';

import { calculateGrossFromNet, calculateTaxFromGross } from './calculator';
import { TAX_CONFIG } from './config';
import type { DisabilityGroup, PensionType, TaxInput } from './types';

const buildInput = (
  year: number,
  overrides: Partial<Omit<TaxInput, 'rules'>> = {},
): TaxInput => ({
  rules: TAX_CONFIG[year],
  pensionType: 'none',
  disabilityGroup: 'none',
  isRepressed: false,
  ...overrides,
});

describe('calculateTaxFromGross', () => {
  it('computes 1500 gross 2026 with tax book', () => {
    const r = calculateTaxFromGross(1500, 0, true, buildInput(2026));

    expect(r.vsaoiEmployee).toBe(157.5);
    expect(r.nonTaxableMinApplied).toBe(550);
    expect(r.reliefDependents).toBe(0);
    expect(r.taxBase).toBe(792.5);
    expect(r.iin).toBe(202.09);
    expect(r.net).toBe(1140.41);
    expect(r.employerVsaoi).toBe(353.85);
    expect(r.riskDuty).toBe(0.36);
    expect(r.totalEmployerCost).toBe(1854.21);
  });

  it('computes 1500 gross 2027 with the 570 non-taxable minimum', () => {
    const r = calculateTaxFromGross(1500, 0, true, buildInput(2027));

    expect(r.vsaoiEmployee).toBe(157.5);
    expect(r.nonTaxableMinApplied).toBe(570);
    expect(r.taxBase).toBe(772.5);
    // 772.5 * 0.255 = 196.9875 → 196.99
    expect(r.iin).toBe(196.99);
    expect(r.net).toBe(1145.51);
    expect(r.totalEmployerCost).toBe(1854.21);
  });

  it('computes the 2027 minimum wage (820 gross)', () => {
    const r = calculateTaxFromGross(TAX_CONFIG[2027].minWage, 0, true, buildInput(2027));

    expect(r.gross).toBe(820);
    expect(r.vsaoiEmployee).toBe(86.1);
    expect(r.taxBase).toBe(163.9);
    // 163.9 * 0.255 = 41.7945 → 41.79
    expect(r.iin).toBe(41.79);
    expect(r.net).toBe(692.11);
  });

  it('applies pensioner rate and special non-taxable with 2 dependents (2026)', () => {
    const r = calculateTaxFromGross(
      2000,
      2,
      true,
      buildInput(2026, { pensionType: 'old_age' as PensionType }),
    );

    expect(r.rateEmp).toBe(0.0925);
    expect(r.vsaoiEmployee).toBe(185);
    expect(r.nonTaxableMinApplied).toBe(500);
    expect(r.reliefDependents).toBe(500);
    expect(r.taxBase).toBe(815);
    expect(r.iin).toBe(207.83);
    expect(r.net).toBe(1607.17);
  });

  it('applies progressive IIN above threshold (20000 gross 2025)', () => {
    const r = calculateTaxFromGross(20000, 0, true, buildInput(2025));

    expect(r.vsaoiEmployee).toBe(2100);
    expect(r.nonTaxableMinApplied).toBe(510);
    expect(r.taxBase).toBe(17390);
    // 8775 * 0.255 = 2237.6325 → 2237.63; 8615 * 0.33 = 2842.95; sum = 5080.58
    expect(r.iin).toBe(5080.58);
    expect(r.net).toBe(12819.42);
  });

  it('gives zero reliefs when tax book is not submitted', () => {
    const r = calculateTaxFromGross(1000, 3, false, buildInput(2026));

    expect(r.nonTaxableMinApplied).toBe(0);
    expect(r.reliefDependents).toBe(0);
    expect(r.reliefDisability).toBe(0);
    expect(r.reliefRepressed).toBe(0);
    expect(r.taxBase).toBe(895);
    expect(r.iin).toBe(228.23);
    expect(r.net).toBe(666.77);
  });

  it('applies disability group 1 relief and special non-taxable', () => {
    const r = calculateTaxFromGross(
      2000,
      0,
      true,
      buildInput(2026, { disabilityGroup: '1' as DisabilityGroup }),
    );

    expect(r.nonTaxableMinApplied).toBe(500);
    expect(r.reliefDisability).toBe(154);
    expect(r.taxBase).toBe(2000 - 210 - 500 - 154);
  });

  it('applies disability group 3 relief amount', () => {
    const r = calculateTaxFromGross(
      2000,
      0,
      true,
      buildInput(2026, { disabilityGroup: '3' as DisabilityGroup }),
    );

    expect(r.reliefDisability).toBe(120);
  });

  it('applies repressed relief', () => {
    const r = calculateTaxFromGross(
      2000,
      0,
      true,
      buildInput(2026, { isRepressed: true }),
    );

    expect(r.reliefRepressed).toBe(154);
    expect(r.nonTaxableMinApplied).toBe(550);
  });

  it('returns zeros for zero gross and skips risk duty', () => {
    const r = calculateTaxFromGross(0, 0, true, buildInput(2026));

    expect(r.gross).toBe(0);
    expect(r.vsaoiEmployee).toBe(0);
    expect(r.iin).toBe(0);
    expect(r.net).toBe(0);
    expect(r.riskDuty).toBe(0);
    expect(r.totalEmployerCost).toBe(0);
  });

  it('clamps negative gross to zero', () => {
    const r = calculateTaxFromGross(-500, 0, true, buildInput(2026));
    expect(r.gross).toBe(0);
    expect(r.net).toBe(0);
  });

  it('never returns a negative tax base when reliefs exceed income', () => {
    const r = calculateTaxFromGross(
      300,
      5,
      true,
      buildInput(2026, { disabilityGroup: '1', isRepressed: true }),
    );
    expect(r.taxBase).toBe(0);
    expect(r.iin).toBe(0);
  });
});

describe('calculateGrossFromNet', () => {
  it('inverts 1140.41 net back to exactly 1500 gross (2026, book)', () => {
    const r = calculateGrossFromNet(1140.41, 0, true, buildInput(2026));
    expect(r.gross).toBe(1500);
    expect(r.net).toBe(1140.41);
  });

  it('inverts 1607.17 net for pensioner with 2 deps (2026, book)', () => {
    const r = calculateGrossFromNet(
      1607.17,
      2,
      true,
      buildInput(2026, { pensionType: 'old_age' }),
    );
    expect(r.gross).toBe(2000);
  });

  it('inverts 12819.42 net in the high IIN band (2025, book)', () => {
    const r = calculateGrossFromNet(12819.42, 0, true, buildInput(2025));
    expect(r.gross).toBe(20000);
  });

  it('returns the net that was asked for, to the cent', () => {
    // Rounding of the two taxes leaves a few net amounts that no gross produces;
    // for those the nearest net within one cent is returned.
    let exact = 0;
    let total = 0;
    for (let net = 300; net <= 9000; net += 17.37) {
      const target = Math.round(net * 100) / 100;
      const r = calculateGrossFromNet(target, 1, true, buildInput(2027));
      total += 1;
      if (r.net === target) exact += 1;
      expect(Math.abs(r.net - target)).toBeLessThanOrEqual(0.011);
      expect(Math.round(r.gross * 100) / 100).toBe(r.gross);
    }
    expect(exact / total).toBeGreaterThan(0.95);
  });

  it('round-trips the net of the minimum and average wage', () => {
    for (const year of [2025, 2026, 2027]) {
      const rules = TAX_CONFIG[year];
      for (const gross of [rules.minWage, rules.avgWage]) {
        const net = calculateTaxFromGross(gross, 0, true, buildInput(year)).net;
        expect(calculateGrossFromNet(net, 0, true, buildInput(year)).gross).toBe(gross);
      }
    }
  });

  it('returns zeros for zero or negative net', () => {
    expect(calculateGrossFromNet(0, 0, true, buildInput(2027)).gross).toBe(0);
    expect(calculateGrossFromNet(-100, 0, true, buildInput(2027)).gross).toBe(0);
  });
});

describe('average wage', () => {
  it('carries the published figure for every supported year', () => {
    expect(TAX_CONFIG[2025].avgWage).toBe(1815);
    expect(TAX_CONFIG[2026].avgWage).toBe(1926);
    expect(TAX_CONFIG[2027].avgWage).toBe(1926);
  });
});

describe('difference between years', () => {
  const net = (year: number, gross: number, book = true, overrides: Partial<Omit<TaxInput, 'rules'>> = {}) =>
    calculateTaxFromGross(gross, 0, book, buildInput(year, overrides)).net;

  it('equals the rise of the non-taxable minimum times the income tax rate', () => {
    // 2027: the minimum rose by 20 EUR, 20 * 25.5 % = 5.10; 2026: by 40 EUR, 10.20.
    for (const gross of [900, 1500, 1926, 4000, 8000]) {
      expect(net(2027, gross) - net(2026, gross)).toBeCloseTo(5.1, 2);
      expect(net(2026, gross) - net(2025, gross)).toBeCloseTo(10.2, 2);
    }
  });

  it('is 20 * 33 % where the higher rate applies', () => {
    expect(net(2027, 12000) - net(2026, 12000)).toBeCloseTo(6.6, 2);
  });

  it('is zero without a tax book and for a pensioner, whose minimum did not change', () => {
    expect(net(2027, 1500, false) - net(2026, 1500, false)).toBeCloseTo(0, 2);
    expect(net(2027, 1500, true, { pensionType: 'old_age' }) - net(2026, 1500, true, { pensionType: 'old_age' })).toBeCloseTo(0, 2);
  });

  it('is zero while the salary is below the non-taxable minimum of both years', () => {
    expect(net(2027, 500) - net(2026, 500)).toBeCloseTo(0, 2);
  });
});
