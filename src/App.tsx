import { useEffect, useMemo, useRef, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

import { SUPPORTED_YEARS, TAX_CONFIG } from './lib/tax/config';
import { calculateGrossFromNet, calculateTaxFromGross } from './lib/tax/calculator';
import { round } from './lib/tax/round';
import type { DisabilityGroup, PensionType, TaxCalculationResult } from './lib/tax/types';
import {
  DEFAULTS,
  MAX_DEPENDENTS,
  buildUrlSearch,
  getInitialState,
  type Lang,
  type Mode,
  type Period,
} from './lib/url-state';
import {
  formatAmountInput,
  formatMoney,
  formatMoneyWhole,
  formatPercent,
  parseAmount,
} from './lib/format';
import { useOnScreen } from './lib/use-on-screen';
import { TRANSLATIONS } from './i18n/translations';
import { AmountField, SLIDER_MAX } from './components/AmountField';
import { Breakdown } from './components/Breakdown';
import { DependentsStepper, SwitchRow } from './components/FormOptions';
import { ResultCard } from './components/ResultCard';
import { Segmented } from './components/Segmented';
import { SpecialConditions } from './components/SpecialConditions';
import { YearBlock } from './components/YearBlock';
import { YearPicker } from './components/YearPicker';

const LANGS: Lang[] = ['lv', 'ru', 'en'];
const CARD = 'grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-[18px] rounded-3xl bg-white p-5 shadow-card wide:p-7';
// Annual gross income above which the solidarity tax note is shown.
const SOLIDARITY_THRESHOLD = 200000;

const SalaryCalculator = () => {
  const initial = useMemo(() => getInitialState(), []);

  const [lang, setLang] = useState<Lang>(initial.lang);
  const [year, setYear] = useState<number>(initial.year);
  const [mode, setMode] = useState<Mode>(initial.mode);
  const [period, setPeriod] = useState<Period>(initial.period);
  const [amount, setAmount] = useState<number>(initial.amount);
  // What is typed in the field. It follows `amount`, except while the person is typing.
  const [amountText, setAmountText] = useState(() => formatAmountInput(initial.amount));
  const [dependents, setDependents] = useState(initial.dependents);
  const [taxBookSubmitted, setTaxBookSubmitted] = useState(initial.book);
  const [pensionType, setPensionType] = useState<PensionType>(initial.pension);
  const [disabilityGroup, setDisabilityGroup] = useState<DisabilityGroup>(initial.disability);
  const [isRepressed, setIsRepressed] = useState(initial.repressed);

  const resultRef = useRef<HTMLDivElement>(null);
  const resultOnScreen = useOnScreen(resultRef);

  useEffect(() => {
    const search = buildUrlSearch({
      lang,
      year,
      mode,
      period,
      amount,
      dependents,
      book: taxBookSubmitted,
      pension: pensionType,
      disability: disabilityGroup,
      repressed: isRepressed,
    });
    const newUrl = search ? `?${search}` : window.location.pathname;
    try {
      window.history.replaceState(null, '', newUrl);
    } catch {
      // A sandboxed frame may refuse to change the address; the calculator works without it.
    }
  }, [lang, year, mode, period, amount, dependents, taxBookSubmitted, pensionType, disabilityGroup, isRepressed]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = TRANSLATIONS[lang];
  const rules = TAX_CONFIG[year] ?? TAX_CONFIG[DEFAULTS.year];
  const isGrossMode = mode === 'gross';
  const isYearly = period === 'yearly';
  // Calculations are monthly; a yearly view shows them multiplied by twelve.
  const factor = isYearly ? 12 : 1;

  const setAmountValue = (value: number) => {
    setAmount(value);
    setAmountText(formatAmountInput(value));
  };

  const changePeriod = (next: Period) => {
    if (next === period) return;
    // The salary stays the same; only the way it is written changes.
    setAmountValue(round(next === 'yearly' ? amount * 12 : amount / 12));
    setPeriod(next);
  };

  const { results, previous } = useMemo(() => {
    const calculate = (forYear: number): TaxCalculationResult => {
      const input = { rules: TAX_CONFIG[forYear], pensionType, disabilityGroup, isRepressed };
      const monthly = amount / factor;
      return isGrossMode
        ? calculateTaxFromGross(monthly, dependents, taxBookSubmitted, input)
        : calculateGrossFromNet(monthly, dependents, taxBookSubmitted, input);
    };
    return {
      results: calculate(TAX_CONFIG[year] ? year : DEFAULTS.year),
      previous: TAX_CONFIG[year - 1] ? calculate(year - 1) : null,
    };
  }, [amount, factor, isGrossMode, dependents, taxBookSubmitted, pensionType, disabilityGroup, isRepressed, year]);

  const mainValue = (isGrossMode ? results.net : results.gross) * factor;
  const mainLabel = isGrossMode ? t.final_net : t.gross_salary;

  let amountLabel: string;
  if (isGrossMode) amountLabel = isYearly ? t.gross_salary_yearly : t.gross_salary_monthly;
  else amountLabel = isYearly ? t.net_salary_yearly : t.net_salary_monthly;

  // The comparison with the previous year is shown for "gross to net" only. In the other
  // direction the same change reads as "the gross salary is smaller", which looks like bad
  // news although the net amount is the same.
  let delta: string | null = null;
  if (previous && isGrossMode) {
    const difference = mainValue - previous.net * factor;
    if (Math.abs(difference) < 0.005) delta = t.delta_same(year - 1);
    else if (difference > 0) delta = t.delta_more(formatMoney(difference), year - 1);
    else delta = t.delta_less(formatMoney(-difference), year - 1);
  }

  const summary = (() => {
    const sentences = [
      t.summary.calc(
        isYearly ? t.summary.period_year : t.summary.period_month,
        (isGrossMode ? t.gross : t.net).toLowerCase(),
        year,
      ),
      taxBookSubmitted ? t.summary.book_yes : t.summary.book_no,
    ];
    if (dependents > 0) sentences.push(t.summary.dependents(dependents));
    const statuses: string[] = [];
    if (pensionType === 'old_age') statuses.push(t.summary.pension_old);
    if (pensionType === 'service') statuses.push(t.summary.pension_service);
    if (disabilityGroup !== 'none') statuses.push(t.summary.disability(disabilityGroup));
    if (isRepressed) statuses.push(t.summary.repressed);
    if (statuses.length > 0) sentences.push(t.summary.status(statuses.join(', ')));
    return sentences.join(' ');
  })();

  const socialLabel = `${t.social_tax} ${formatPercent(results.rateEmp, lang, 2)}`;
  const incomeLabel =
    `${t.income_tax} ${formatPercent(rules.iinRateLow, lang, 1)}` +
    (results.taxBase > rules.iinThreshold ? ` / ${formatPercent(rules.iinRateHigh, lang, 0)}` : '');

  const shareOf = (part: number) => (results.gross > 0 ? Math.max(0, part / results.gross) : 0);
  const shares = [
    { key: 'net' as const, label: t.net, value: results.net },
    { key: 'income' as const, label: t.income_tax_short, value: results.iin },
    { key: 'social' as const, label: t.social_tax, value: results.vsaoiEmployee },
  ].map((item) => ({
    ...item,
    share: shareOf(item.value),
    percent: formatPercent(shareOf(item.value), lang),
    value: item.value * factor,
  }));

  const reliefs = [
    { label: t.relief_min, value: results.nonTaxableMinApplied },
    { label: t.relief_dep, value: results.reliefDependents },
    { label: t.relief_dis, value: results.reliefDisability },
    { label: t.relief_rep, value: results.reliefRepressed },
  ]
    .filter((line) => line.value > 0)
    .map((line) => ({ ...line, value: line.value * factor }));

  // Minimum and average wage are gross figures. In the net direction the field takes the net
  // that corresponds to them.
  const quickAmounts = [
    { key: 'min', label: t.quick_min, gross: rules.minWage },
    { key: 'avg', label: t.quick_avg, gross: rules.avgWage },
  ].map((item) => ({
    key: item.key,
    label: item.label,
    value: formatMoneyWhole(item.gross * factor),
    pressed: Math.abs(results.gross - item.gross) < 0.005,
    onSelect: () => {
      const input = { rules, pensionType, disabilityGroup, isRepressed };
      const monthly = isGrossMode
        ? item.gross
        : calculateTaxFromGross(item.gross, dependents, taxBookSubmitted, input).net;
      setAmountValue(round(monthly * factor));
    },
  }));

  const belowMinimum = results.gross > 0 && results.gross < rules.minWage - 0.005;

  const reliefText = (value: number) => t.fx_relief(formatMoneyWhole(value));
  const effects = {
    pension: {
      none: t.fx_standard,
      old_age: t.fx_social(formatPercent(rules.vsaoiPensionerEmployee, lang, 2)),
      service: t.fx_social(formatPercent(rules.vsaoiServiceEmployee, lang, 2)),
    },
    disability: {
      none: t.fx_no_relief,
      '1': reliefText(rules.disabilityRelief12),
      '2': reliefText(rules.disabilityRelief12),
      '3': reliefText(rules.disabilityRelief3),
    },
    repressed: { no: t.fx_no_relief, yes: reliefText(rules.repressedRelief) },
  };

  const changeText = (current: number, prior: number) => {
    const difference = current - prior;
    if (difference === 0) return `(${t.unchanged})`;
    return `(${difference > 0 ? '+' : '−'}${formatMoneyWhole(Math.abs(difference))})`;
  };

  const getCalculation = () =>
    [
      `${t.title}, ${year}`,
      `${isYearly ? t.gross_salary_yearly : t.gross_salary_monthly}: ${formatMoney(results.gross * factor)}`,
      `${socialLabel}: −${formatMoney(results.vsaoiEmployee * factor)}`,
      `${incomeLabel}: −${formatMoney(results.iin * factor)}`,
      `${isYearly ? t.net_salary_yearly : t.net_salary_monthly}: ${formatMoney(results.net * factor)}`,
      `${t.total_cost}: ${formatMoney(results.totalEmployerCost * factor)}`,
      summary,
    ].join('\n');

  return (
    <div className="min-h-screen bg-page font-sans text-ink">
      <div className="mx-auto flex min-h-screen w-full max-w-[1240px] flex-col gap-4 px-4 pt-4 wide:gap-5 wide:px-8 wide:pt-7">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[clamp(1.5rem,6.4vw,2rem)] font-extrabold leading-[1.15] tracking-[-0.02em]">{t.title}</h1>
            <p className="text-sm text-ink-soft">{t.subtitle}</p>
          </div>
          <Segmented
            label={t.a11y.language}
            value={lang}
            onChange={setLang}
            options={LANGS.map((value) => ({ value, label: TRANSLATIONS[value].label }))}
          />
        </header>

        <main className="flex flex-col gap-4 wide:grid wide:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] wide:grid-rows-[auto_1fr] wide:items-start wide:gap-5">
          <section className={`${CARD} order-1 wide:col-start-1 wide:row-start-1`}>
            <Segmented
              variant="tabs"
              label={t.a11y.calculation_mode}
              value={mode}
              onChange={setMode}
              options={[
                { value: 'gross', label: t.gross_to_net },
                { value: 'net', label: t.net_to_gross },
              ]}
            />
            <AmountField
              label={amountLabel}
              text={amountText}
              onText={(raw) => {
                setAmountText(raw);
                setAmount(parseAmount(raw));
              }}
              onBlur={() => setAmountText(formatAmountInput(amount))}
              sliderValue={amount / factor}
              sliderLabel={t.slider}
              sliderValueText={formatMoneyWhole(amount)}
              onSlider={(monthly) => setAmountValue(monthly * factor)}
              rangeMin={formatMoneyWhole(0)}
              rangeMax={formatMoneyWhole(SLIDER_MAX * factor)}
              hint={belowMinimum ? t.min_hint(formatMoneyWhole(rules.minWage * factor)) : null}
              period={
                <Segmented
                  label={t.a11y.period}
                  value={period}
                  onChange={changePeriod}
                  options={[
                    { value: 'monthly', label: t.monthly },
                    { value: 'yearly', label: t.yearly },
                  ]}
                  onField
                />
              }
              quickLabel={t.quick_label}
              quick={quickAmounts}
            />
          </section>

          <section className={`${CARD} order-3 wide:col-start-1 wide:row-start-2`}>
            <DependentsStepper
              label={t.dependents}
              hint={t.dependents_hint}
              value={dependents}
              onChange={setDependents}
              max={MAX_DEPENDENTS}
              decrementLabel={t.a11y.dependents_decrement}
              incrementLabel={t.a11y.dependents_increment}
            />
            <SwitchRow
              label={t.tax_book}
              state={taxBookSubmitted ? t.submitted : t.not_submitted}
              checked={taxBookSubmitted}
              onChange={setTaxBookSubmitted}
            />
            <SpecialConditions
              t={t}
              pension={pensionType}
              disability={disabilityGroup}
              repressed={isRepressed}
              onPension={setPensionType}
              onDisability={setDisabilityGroup}
              onRepressed={setIsRepressed}
              effects={effects}
              showSpecialNote={taxBookSubmitted && (pensionType !== 'none' || disabilityGroup !== 'none')}
              showNoBookNote={!taxBookSubmitted && (disabilityGroup !== 'none' || isRepressed)}
            />
            <YearBlock
              label={t.calc_year}
              title={t.tax_env(year)}
              figures={[
                {
                  label: t.min_wage_info,
                  value: formatMoneyWhole(rules.minWage),
                  change: changeText(rules.minWage, rules.priorMinWage),
                  rose: rules.minWage > rules.priorMinWage,
                },
                {
                  label: t.non_taxable,
                  value: formatMoneyWhole(rules.nonTaxableMin),
                  change: changeText(rules.nonTaxableMin, rules.priorNonTaxableMin),
                  rose: rules.nonTaxableMin > rules.priorNonTaxableMin,
                },
                {
                  label: t.avg_wage,
                  value: formatMoneyWhole(rules.avgWage),
                  source: t.avg_period[rules.avgWagePeriod],
                  kind: 'wage',
                },
              ]}
            >
              <YearPicker
                label={t.a11y.year}
                previousLabel={t.a11y.year_previous}
                nextLabel={t.a11y.year_next}
                years={SUPPORTED_YEARS}
                value={year}
                onChange={setYear}
              />
            </YearBlock>
          </section>

          {/* On a phone the result sits right under the amount; on a wide screen it is a column
              that stays in view while the form scrolls. */}
          <div className="contents wide:sticky wide:top-5 wide:col-start-2 wide:row-span-2 wide:row-start-1 wide:flex wide:flex-col wide:gap-5">
            <ResultCard
              title={`${t.results_title} (${year})`}
              label={mainLabel}
              value={mainValue}
              delta={delta}
              summary={summary}
              copyLabel={t.copy_value}
              copiedLabel={t.copied}
              anchorRef={resultRef}
            />
            <Breakdown
              whereTitle={t.where}
              whereLabel={`${t.where}: ${shares.map((item) => `${item.label} ${item.percent}`).join(', ')}`}
              shares={shares}
              reliefsTitle={t.reliefs_title}
              reliefs={reliefs}
              noReliefs={t.no_reliefs}
              employerTitle={t.employer_costs}
              employerLines={[
                { label: t.gross, value: results.gross * factor },
                {
                  label: `${t.employer_social} ${formatPercent(results.rateEmployer, lang, 2)}`,
                  value: results.employerVsaoi * factor,
                },
                { label: t.risk_duty, value: results.riskDuty * factor },
              ]}
              total={{ label: t.total_cost, value: results.totalEmployerCost * factor }}
              warning={
                results.gross * 12 > SOLIDARITY_THRESHOLD
                  ? { title: t.summary.warning_title, text: t.summary.warning_text }
                  : null
              }
              copyValueLabel={t.copy_value}
              copyLinkLabel={t.copy_link}
              copyCalcLabel={t.copy_calc}
              copiedLabel={t.copied}
              getLink={() => window.location.href}
              getCalculation={getCalculation}
            />
          </div>
        </main>

        <footer className="pb-5 pt-1 text-center text-[13px] text-ink-soft">{t.source(year)}</footer>

        {/* Compact result at the bottom of a phone screen once the big number has scrolled away. */}
        {!resultOnScreen && (
          <div className="sticky bottom-0 z-20 -mx-4 mt-auto flex items-baseline justify-between gap-3 border-t border-line bg-white px-4 pb-[calc(0.625rem+env(safe-area-inset-bottom,0px))] pt-2.5 shadow-[0_-4px_16px_rgb(17_24_39/0.08)] wide:hidden">
            <span className="text-[13px]">
              {isGrossMode ? t.net : t.gross} {isYearly ? t.per_year : t.per_month}
            </span>
            <strong className="whitespace-nowrap text-xl font-extrabold tabular-nums">{formatMoney(mainValue)}</strong>
          </div>
        )}
      </div>
      <Analytics />
      <SpeedInsights />
    </div>
  );
};

export default SalaryCalculator;
