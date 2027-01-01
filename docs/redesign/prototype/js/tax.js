// Tax rules and calculation for the prototype.
// Ported line by line from src/lib/tax/config.ts and src/lib/tax/calculator.ts,
// so every design variant shows the same numbers as the product.
(function (P) {
  const base = {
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
  };

  // avgWage: average gross monthly wage for full-time work, Central Statistical Bureau (CSP).
  // 2025 is the annual figure (published 03.03.2026). The 2026 annual figure is not out yet,
  // so 2026 and 2027 use the latest quarter, Q3 2026 (published 03.12.2026).
  const RULES = {
    2025: { ...base, minWage: 740, nonTaxableMin: 510, avgWage: 1815, avgKey: '2025' },
    2026: { ...base, minWage: 780, nonTaxableMin: 550, avgWage: 1926, avgKey: '2026q3' },
    2027: { ...base, minWage: 820, nonTaxableMin: 570, avgWage: 1926, avgKey: '2026q3' },
  };

  const round = (num) => Math.round((num + Number.EPSILON) * 100) / 100;

  function fromGross(grossVal, depCount, hasBook, input) {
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
      appliedNonTaxable =
        pensionType !== 'none' || disabilityGroup !== 'none' ? rules.specialNonTaxable : rules.nonTaxableMin;
      reliefDependents = round(depCount * rules.dependentRelief);
      if (disabilityGroup === '1' || disabilityGroup === '2') reliefDisability = rules.disabilityRelief12;
      if (disabilityGroup === '3') reliefDisability = rules.disabilityRelief3;
      if (isRepressed) reliefRepressed = rules.repressedRelief;
    }

    const totalReliefs = reliefDependents + reliefDisability + reliefRepressed;
    const taxBase = Math.max(0, round(safeGross - vsaoiEmp - appliedNonTaxable - totalReliefs));

    let iin = 0;
    if (taxBase > rules.iinThreshold) {
      iin = round(rules.iinThreshold * rules.iinRateLow) + round(round(taxBase - rules.iinThreshold) * rules.iinRateHigh);
    } else {
      iin = round(taxBase * rules.iinRateLow);
    }

    const net = round(safeGross - vsaoiEmp - iin);
    const employerVsaoi = round(safeGross * rateEmployer);
    const riskDuty = safeGross > 0 ? rules.riskDuty : 0;
    const totalEmployerCost = round(safeGross + employerVsaoi + riskDuty);

    return {
      gross: safeGross,
      net,
      vsaoiEmployee: vsaoiEmp,
      iin,
      employerVsaoi,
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

  // Differs from the product on purpose: the product stops once it is within 5 cents of the
  // requested net and returns an unrounded gross. Here the gross is a whole number of cents
  // whose net matches the request, and a whole-euro gross wins when it gives the same net.
  function fromNet(targetNet, depCount, hasBook, input) {
    const calc = (g) => fromGross(g, depCount, hasBook, input);
    let low = targetNet;
    let high = targetNet * 2.5;
    for (let i = 0; i < 50; i++) {
      const mid = (low + high) / 2;
      if (calc(mid).net < targetNet) low = mid;
      else high = mid;
    }
    const base = Math.round(high * 100);
    let best = null;
    let bestDiff = Infinity;
    for (let k = -3; k <= 3; k++) {
      const res = calc((base + k) / 100);
      const diff = Math.abs(res.net - targetNet);
      if (diff < bestDiff - 1e-9) {
        best = res;
        bestDiff = diff;
      }
    }
    const whole = calc(Math.round(best.gross));
    return Math.abs(whole.net - targetNet) <= bestDiff + 1e-9 ? whole : best;
  }

  P.tax = { RULES, YEARS: [2025, 2026, 2027], fromGross, fromNet };
})((window.Proto = window.Proto || {}));
