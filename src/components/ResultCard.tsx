import type { RefObject } from 'react';

import { formatForCopy, formatMoney } from '../lib/format';
import { AnimatedCounter } from './AnimatedCounter';
import { CopyButton } from './CopyButton';

type Props = {
  title: string;
  label: string;
  value: number;
  delta: string | null;
  summary: string;
  copyLabel: string;
  copiedLabel: string;
  // Marks the number, so the compact bar can tell when it has scrolled away.
  anchorRef: RefObject<HTMLDivElement | null>;
};

export const ResultCard = ({ title, label, value, delta, summary, copyLabel, copiedLabel, anchorRef }: Props) => (
  <section className="result-card order-2 grid min-w-0 gap-3 rounded-3xl bg-accent-strong p-5 text-white shadow-hero wide:p-7 [&_:focus-visible]:outline-white">
    <h2 className="text-xs font-bold uppercase tracking-[0.08em] text-accent-pale">{title}</h2>
    <div ref={anchorRef} className="grid min-w-0 gap-1">
      <span className="text-sm font-semibold text-accent-pale">{label}</span>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <strong
          aria-hidden="true"
          className="result-value font-extrabold leading-[1.05] tracking-[-0.03em] tabular-nums [overflow-wrap:anywhere]"
        >
          <AnimatedCounter value={value} />
        </strong>
        {/* Screen readers get the final amount once, not every frame of the animation. */}
        <span className="sr-only" aria-live="polite">
          {label}: {formatMoney(value)}
        </span>
        <CopyButton getText={() => formatForCopy(value)} label={copyLabel} copiedLabel={copiedLabel} onAccent />
      </div>
      {delta && (
        <span className="justify-self-start rounded-full bg-white/15 px-2.5 py-1 text-[13px] font-semibold">{delta}</span>
      )}
    </div>
    <p className="border-t border-white/20 pt-3 text-[13px] leading-normal text-accent-pale">{summary}</p>
  </section>
);
