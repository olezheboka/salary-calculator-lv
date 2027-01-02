import type { ReactNode } from 'react';
import { ArrowUpRight, Calendar, Equal, Info, Users } from 'lucide-react';

type Figure = {
  label: string;
  value: string;
  // "(+40 €)" or "(unchanged)" next to the value.
  change?: string;
  rose?: boolean;
  // Where the figure comes from, under the label.
  source?: string;
  kind?: 'rule' | 'wage';
};

type Props = {
  label: string;
  title: string;
  figures: Figure[];
  // The year switch.
  children: ReactNode;
};

export const YearBlock = ({ label, title, figures, children }: Props) => (
  <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3.5 border-t border-line pt-[18px]">
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
      <span className="inline-flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.06em] text-ink-soft">
        <Calendar size={18} aria-hidden="true" />
        {label}
      </span>
      {children}
    </div>
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2.5 rounded-2xl border border-line bg-[#f7f8fa] p-4">
      <h3 className="flex items-center gap-2 text-sm font-bold">
        <Info size={18} aria-hidden="true" className="flex-none text-accent" />
        {title}
      </h3>
      {figures.map((figure) => {
        const Icon = figure.kind === 'wage' ? Users : figure.rose ? ArrowUpRight : Equal;
        return (
          // The icon and the value sit on the first line of the label, so a label that wraps to two
          // lines does not leave the icon hanging between them. On a very narrow screen the value
          // moves under its label instead of pushing the card wider.
          <div key={figure.label} className="flex flex-wrap items-start gap-x-2 text-sm">
            <Icon size={16} aria-hidden="true" className="mt-0.5 flex-none text-accent" />
            <span className="min-w-0 flex-[1_1_7rem] text-ink-soft">
              {figure.label}
              {figure.source && <small className="block text-xs">{figure.source}</small>}
            </span>
            <span className="ml-auto flex-none whitespace-nowrap tabular-nums">
              <strong>{figure.value}</strong>
              {figure.change && <span className="text-[13px] text-ink-soft"> {figure.change}</span>}
            </span>
          </div>
        );
      })}
    </div>
  </div>
);
