import type { CSSProperties, ReactNode } from 'react';

export const SLIDER_MAX = 8000;
const SLIDER_STEP = 50;

type QuickAmount = {
  key: string;
  label: string;
  value: string;
  pressed: boolean;
  onSelect: () => void;
};

type Props = {
  label: string;
  text: string;
  onText: (raw: string) => void;
  onBlur: () => void;
  // Position of the slider: the monthly amount, whatever period is shown.
  sliderValue: number;
  sliderLabel: string;
  sliderValueText: string;
  onSlider: (monthly: number) => void;
  rangeMin: string;
  rangeMax: string;
  hint: string | null;
  period: ReactNode;
  quickLabel: string;
  quick: QuickAmount[];
};

export const AmountField = ({
  label,
  text,
  onText,
  onBlur,
  sliderValue,
  sliderLabel,
  sliderValueText,
  onSlider,
  rangeMin,
  rangeMax,
  hint,
  period,
  quickLabel,
  quick,
}: Props) => {
  const shown = Math.min(SLIDER_MAX, Math.max(0, sliderValue));
  const fill = { '--fill': `${(shown / SLIDER_MAX) * 100}%` } as CSSProperties;

  return (
    <>
      <div>
        <div className="relative">
          <div className="rounded-b-lg rounded-t-2xl bg-field pb-3.5 pl-4 pr-2.5 pt-2.5 has-[input[type=text]:focus]:shadow-[inset_0_0_0_2px_#2563eb]">
            <label htmlFor="salary-amount" className="text-[13px] font-medium text-ink-soft">
              {label}
            </label>
            <div className="flex items-center gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span aria-hidden="true" className="text-2xl text-ink-soft">
                  €
                </span>
                <input
                  id="salary-amount"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={text}
                  onChange={(e) => onText(e.target.value)}
                  onBlur={onBlur}
                  aria-describedby={hint ? 'salary-amount-hint' : undefined}
                  className="min-h-[48px] w-full min-w-0 flex-1 bg-transparent text-[30px] font-bold tabular-nums outline-none"
                />
              </div>
              <div className="flex-none">{period}</div>
            </div>
            {hint && (
              <p id="salary-amount-hint" className="pb-1.5 pr-1.5 pt-0.5 text-[13px] text-ink-soft">
                {hint}
              </p>
            )}
          </div>
          <input
            type="range"
            min={0}
            max={SLIDER_MAX}
            step={SLIDER_STEP}
            value={shown}
            onChange={(e) => onSlider(Number(e.target.value))}
            aria-label={sliderLabel}
            aria-valuetext={sliderValueText}
            style={fill}
            className="amount-range absolute -bottom-[22px] left-3.5 w-[calc(100%-28px)]"
          />
        </div>
        <div aria-hidden="true" className="mt-3.5 flex justify-between px-3.5 text-[13px] tabular-nums text-ink-soft">
          <span>{rangeMin}</span>
          <span>{rangeMax}</span>
        </div>
      </div>

      <div role="group" aria-label={quickLabel} className="grid grid-cols-2 gap-2">
        {quick.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={item.pressed}
            onClick={item.onSelect}
            className="grid min-h-[54px] content-center gap-px rounded-[14px] border border-line bg-white px-3.5 py-2 text-left transition-colors hover:border-accent aria-pressed:border-accent aria-pressed:bg-tint wide:grid-cols-[minmax(0,1fr)_auto] wide:items-center wide:gap-3"
          >
            <span className="text-[13px] text-ink-soft">{item.label}</span>
            <strong className="text-base font-bold tabular-nums">{item.value}</strong>
          </button>
        ))}
      </div>
    </>
  );
};
