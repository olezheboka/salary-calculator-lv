import type { ReactNode } from 'react';

type Option<T> = { value: T; label: ReactNode };

type Props<T> = {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  // `tabs` draws underlined tabs; `pill` a grey track with a white active button.
  variant?: 'pill' | 'tabs';
  // Stretch the buttons over the full width.
  fill?: boolean;
  // A darker track, for a control that sits on a grey field.
  onField?: boolean;
};

export const Segmented = <T extends string | number>({
  label,
  options,
  value,
  onChange,
  variant = 'pill',
  fill = false,
  onField = false,
}: Props<T>) => {
  if (variant === 'tabs') {
    return (
      <div role="group" aria-label={label} className="flex border-b border-line">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className="-mb-px min-h-[48px] min-w-0 flex-1 border-b-2 border-transparent px-2 text-[15px] font-semibold leading-tight text-ink-soft transition-colors hover:text-ink aria-pressed:border-accent aria-pressed:text-accent-strong"
          >
            {option.label}
          </button>
        ))}
      </div>
    );
  }

  // The track is 36px high so the switch stays quiet next to the amount; the pseudo-element
  // keeps the touch target at 44px.
  return (
    <div
      role="group"
      aria-label={label}
      className={`${fill ? 'flex' : 'inline-flex'} max-w-full gap-0.5 rounded-[10px] p-[3px] ${onField ? 'bg-[#e1e5eb]' : 'bg-seg'}`}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`relative h-[30px] min-w-[44px] rounded-[7px] px-3 text-center text-[13px] font-semibold leading-none text-ink-soft transition-colors before:absolute before:inset-x-0 before:-inset-y-[7px] before:content-[''] hover:text-ink aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-seg ${
            fill ? 'min-w-0 flex-1' : 'flex-auto'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};
