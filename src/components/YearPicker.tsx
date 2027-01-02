import { ChevronLeft, ChevronRight } from 'lucide-react';

type Props = {
  // Accessible name of the control, "Year".
  label: string;
  previousLabel: string;
  nextLabel: string;
  // In ascending order.
  years: readonly number[];
  value: number;
  onChange: (year: number) => void;
};

// The arrows are 28px, about the height of the label next to them; the pseudo-element keeps the
// touch target at 44px.
const ARROW =
  "relative grid h-7 w-7 place-items-center rounded-lg bg-seg text-ink transition-colors before:absolute before:-inset-2 before:content-[''] hover:bg-[#e1e5eb] disabled:text-[#9aa3b0] disabled:hover:bg-seg";

// Arrows to the previous and the next year. Unlike a switch with a button per year, it takes the
// same room however many years there are.
export const YearPicker = ({ label, previousLabel, nextLabel, years, value, onChange }: Props) => {
  const index = years.indexOf(value);
  return (
    <div role="group" aria-label={label} className="flex flex-none items-center gap-1">
      <button
        type="button"
        aria-label={previousLabel}
        disabled={index <= 0}
        onClick={() => onChange(years[index - 1])}
        className={ARROW}
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <output aria-live="polite" className="min-w-[46px] text-center text-[15px] font-bold leading-7 tabular-nums">
        {value}
      </output>
      <button
        type="button"
        aria-label={nextLabel}
        disabled={index >= years.length - 1}
        onClick={() => onChange(years[index + 1])}
        className={ARROW}
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
};
