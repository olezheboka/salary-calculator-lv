import { Minus, Plus } from 'lucide-react';

type StepperProps = {
  label: string;
  hint: string;
  value: number;
  onChange: (value: number) => void;
  max: number;
  decrementLabel: string;
  incrementLabel: string;
};

export const DependentsStepper = ({ label, hint, value, onChange, max, decrementLabel, incrementLabel }: StepperProps) => (
  <div className="flex min-w-0 items-center justify-between gap-3">
    <div className="grid min-w-0 gap-0.5">
      <span id="dependents-label" className="text-sm font-semibold">
        {label}
      </span>
      <span className="text-[13px] text-ink-soft">{hint}</span>
    </div>
    <div
      role="group"
      aria-labelledby="dependents-label"
      className="flex flex-none items-center gap-0.5 rounded-xl border border-line bg-white p-0.5"
    >
      <button
        type="button"
        aria-label={decrementLabel}
        disabled={value <= 0}
        onClick={() => onChange(Math.max(0, value - 1))}
        className="grid h-11 w-11 place-items-center rounded-[10px] transition-colors hover:bg-field disabled:text-[#9aa3b0] disabled:hover:bg-transparent"
      >
        <Minus size={20} aria-hidden="true" />
      </button>
      <output aria-live="polite" className="min-w-[32px] text-center text-lg font-bold tabular-nums">
        {value}
      </output>
      <button
        type="button"
        aria-label={incrementLabel}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="grid h-11 w-11 place-items-center rounded-[10px] transition-colors hover:bg-field disabled:text-[#9aa3b0] disabled:hover:bg-transparent"
      >
        <Plus size={20} aria-hidden="true" />
      </button>
    </div>
  </div>
);

type SwitchProps = {
  label: string;
  state: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export const SwitchRow = ({ label, state, checked, onChange }: SwitchProps) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="flex min-h-[44px] w-full min-w-0 items-center justify-between gap-3 text-left"
  >
    <span className="grid min-w-0 gap-0.5">
      <span className="text-sm font-semibold">{label}</span>
      <span className="text-[13px] text-ink-soft">{state}</span>
    </span>
    <span
      aria-hidden="true"
      className={`h-7 w-12 flex-none rounded-full p-[3px] transition-colors ${checked ? 'bg-accent' : 'bg-[#7c8797]'}`}
    >
      <span
        className={`block h-[22px] w-[22px] rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.3)] transition-transform ${
          checked ? 'translate-x-5' : ''
        }`}
      />
    </span>
  </button>
);
