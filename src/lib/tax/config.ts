import type { TaxRules } from './types';

// Average gross monthly wage, full-time equivalent (Central Statistical Bureau, stat.gov.lv):
// 2025 annual figure 1815 EUR (published 03.03.2026); 3rd quarter of 2026 1926 EUR (published
// 03.12.2026). The annual figure for 2026 is not published yet, so 2026 and 2027 use the latest
// quarter. Update when the bureau publishes the 2026 annual figure.
export const TAX_CONFIG: Record<number, TaxRules> = {
  2025: {
    minWage: 740,
    nonTaxableMin: 510,
    priorMinWage: 700,
    priorNonTaxableMin: 510,
    vsaoiEmployee: 0.105,
    vsaoiEmployer: 0.2359,
    vsaoiPensionerEmployee: 0.0925,
    vsaoiPensionerEmployer: 0.2077,
    vsaoiServiceEmployee: 0.0976,
    vsaoiServiceEmployer: 0.2194,
    iinRateLow: 0.255,
    iinRateHigh: 0.33,
    iinThreshold: 8775,
    dependentRelief: 250,
    riskDuty: 0.36,
    disabilityRelief12: 154,
    disabilityRelief3: 120,
    repressedRelief: 154,
    specialNonTaxable: 500,
    avgWage: 1815,
    avgWagePeriod: '2025',
  },
  2026: {
    minWage: 780,
    nonTaxableMin: 550,
    priorMinWage: 740,
    priorNonTaxableMin: 510,
    vsaoiEmployee: 0.105,
    vsaoiEmployer: 0.2359,
    vsaoiPensionerEmployee: 0.0925,
    vsaoiPensionerEmployer: 0.2077,
    vsaoiServiceEmployee: 0.0976,
    vsaoiServiceEmployer: 0.2194,
    iinRateLow: 0.255,
    iinRateHigh: 0.33,
    iinThreshold: 8775,
    dependentRelief: 250,
    riskDuty: 0.36,
    disabilityRelief12: 154,
    disabilityRelief3: 120,
    repressedRelief: 154,
    specialNonTaxable: 500,
    avgWage: 1926,
    avgWagePeriod: '2026q3',
  },
  // 2027: minimum wage and non-taxable minimum per the Ministry of Finance table
  // (fm.gov.lv, published 23.12.2026). The ministry lists no other payroll changes,
  // so the remaining values are carried over from 2026.
  2027: {
    minWage: 820,
    nonTaxableMin: 570,
    priorMinWage: 780,
    priorNonTaxableMin: 550,
    vsaoiEmployee: 0.105,
    vsaoiEmployer: 0.2359,
    vsaoiPensionerEmployee: 0.0925,
    vsaoiPensionerEmployer: 0.2077,
    vsaoiServiceEmployee: 0.0976,
    vsaoiServiceEmployer: 0.2194,
    iinRateLow: 0.255,
    iinRateHigh: 0.33,
    iinThreshold: 8775,
    dependentRelief: 250,
    riskDuty: 0.36,
    disabilityRelief12: 154,
    disabilityRelief3: 120,
    repressedRelief: 154,
    specialNonTaxable: 500,
    avgWage: 1926,
    avgWagePeriod: '2026q3',
  },
};

export const SUPPORTED_YEARS = [2025, 2026, 2027] as const;
export type SupportedYear = (typeof SUPPORTED_YEARS)[number];

export const isSupportedYear = (y: number): y is SupportedYear =>
  (SUPPORTED_YEARS as readonly number[]).includes(y);
