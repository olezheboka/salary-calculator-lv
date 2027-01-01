import { round } from './round';
import type { TaxCalculationResult, TaxInput } from './types';

export function calculateTaxFromGross(
  grossVal: number,
  depCount: number,
  hasBook: boolean,
  input: TaxInput,
): TaxCalculationResult {
  const { rules, pensionType, disabilityGroup, isRepressed } = input;
  const safeGross = Math.max(0, grossVal || 0);

  let rateEmp = rules.vsaoiEmployee;
  let rateEmployer = rules.vsaoiEmployer;

  if (pensionType === 'old_age') {
    rateEmp = rules.vsaoiPensionerEmployee;
    rateEmployer = rules.vsaoiPensionerEmployer;
  } else if (pensionType === 'service') {
    rateEmp = rules.vsaoiServiceEmployee;
    rateEmployer = rules.vsaoiServiceEmployer;
  }

  const vsaoiEmp = round(safeGross * rateEmp);

  let appliedNonTaxable = 0;
  let reliefDependents = 0;
  let reliefDisability = 0;
  let reliefRepressed = 0;

  if (hasBook) {
    if (pensionType !== 'none' || disabilityGroup !== 'none') {
      appliedNonTaxable = rules.specialNonTaxable;
    } else {
      appliedNonTaxable = rules.nonTaxableMin;
    }

    reliefDependents = round(depCount * rules.dependentRelief);

    if (disabilityGroup === '1' || disabilityGroup === '2') reliefDisability = rules.disabilityRelief12;
    if (disabilityGroup === '3') reliefDisability = rules.disabilityRelief3;

    if (isRepressed) reliefRepressed = rules.repressedRelief;
  }

  const totalReliefs = reliefDependents + reliefDisability + reliefRepressed;

  const taxBase = Math.max(0, round(safeGross - vsaoiEmp - appliedNonTaxable - totalReliefs));

  let iin = 0;
  if (taxBase > rules.iinThreshold) {
    const highPart = round(taxBase - rules.iinThreshold);
    const lowPart = rules.iinThreshold;
    const iinLow = round(lowPart * rules.iinRateLow);
    const iinHigh = round(highPart * rules.iinRateHigh);
    iin = iinLow + iinHigh;
  } else {
    iin = round(taxBase * rules.iinRateLow);
  }

  const net = round(safeGross - vsaoiEmp - iin);
  const vsaoiEmployer = round(safeGross * rateEmployer);
  const riskDuty = safeGross > 0 ? rules.riskDuty : 0;
  const totalEmployerCost = round(safeGross + vsaoiEmployer + riskDuty);

  return {
    gross: safeGross,
    net,
    vsaoiEmployee: vsaoiEmp,
    iin,
    employerVsaoi: vsaoiEmployer,
    riskDuty,
    totalEmployerCost,
    nonTaxableMinApplied: appliedNonTaxable,
    reliefDependents,
    reliefDisability,
    reliefRepressed,
    totalReliefsApplied: totalReliefs,
    taxBase,
    rateEmp,
    rateEmployer,
  };
}

// Finds the gross salary whose net equals the requested amount to the cent.
// Net grows with gross, so a bisection narrows the answer down; the cents around it are then
// checked one by one, because rounding of the two taxes can shift the match by a cent.
// A whole-euro gross wins when it gives the same net.
export function calculateGrossFromNet(
  targetNet: number,
  depCount: number,
  hasBook: boolean,
  input: TaxInput,
): TaxCalculationResult {
  const calc = (gross: number) => calculateTaxFromGross(gross, depCount, hasBook, input);
  const safeNet = Math.max(0, targetNet || 0);

  let low = safeNet;
  let high = safeNet * 2.5;
  for (let iterations = 0; iterations < 50; iterations++) {
    const mid = (low + high) / 2;
    if (calc(mid).net < safeNet) low = mid;
    else high = mid;
  }

  const baseCents = Math.round(high * 100);
  let best = calc(baseCents / 100);
  let bestDiff = Math.abs(best.net - safeNet);
  for (let offset = -3; offset <= 3; offset++) {
    const candidate = calc((baseCents + offset) / 100);
    const diff = Math.abs(candidate.net - safeNet);
    if (diff < bestDiff - 1e-9) {
      best = candidate;
      bestDiff = diff;
    }
  }

  const whole = calc(Math.round(best.gross));
  return Math.abs(whole.net - safeNet) <= bestDiff + 1e-9 ? whole : best;
}
