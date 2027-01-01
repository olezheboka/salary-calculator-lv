import type { ReactNode } from 'react';
import { Copy, Info, Link2 } from 'lucide-react';

import { formatForCopy, formatMoney } from '../lib/format';
import { CopyButton, CopyTextButton } from './CopyButton';

type Share = {
  key: 'net' | 'income' | 'social';
  label: string;
  percent: string;
  share: number;
  value: number;
};

type Line = { label: string; value: number };

type Props = {
  whereTitle: string;
  whereLabel: string;
  shares: Share[];
  reliefsTitle: string;
  reliefs: Line[];
  noReliefs: string;
  employerTitle: string;
  employerLines: Line[];
  total: Line;
  warning: { title: string; text: string } | null;
  copyValueLabel: string;
  copyLinkLabel: string;
  copyCalcLabel: string;
  copiedLabel: string;
  getLink: () => string;
  getCalculation: () => string;
};

const SHARE_COLOUR: Record<Share['key'], string> = {
  net: 'bg-accent',
  income: 'bg-[#8fb0f3]',
  social: 'bg-[#aeb8c6]',
};

const Heading = ({ children }: { children: ReactNode }) => <h2 className="text-[15px] font-bold">{children}</h2>;

const Row = ({ label, value }: Line) => (
  <div className="flex items-baseline justify-between gap-4 text-sm">
    <span className="min-w-0 text-ink-soft">{label}</span>
    <span className="flex-none whitespace-nowrap font-semibold tabular-nums">{formatMoney(value)}</span>
  </div>
);

export const Breakdown = ({
  whereTitle,
  whereLabel,
  shares,
  reliefsTitle,
  reliefs,
  noReliefs,
  employerTitle,
  employerLines,
  total,
  warning,
  copyValueLabel,
  copyLinkLabel,
  copyCalcLabel,
  copiedLabel,
  getLink,
  getCalculation,
}: Props) => (
  <section className="order-4 grid min-w-0 content-start gap-[18px] rounded-3xl bg-white p-5 shadow-card wide:p-7">
    <Heading>{whereTitle}</Heading>
    <div role="img" aria-label={whereLabel} className="flex h-3.5 gap-[3px]">
      {shares.map((item) => (
        <span
          key={item.key}
          style={{ flexGrow: item.share }}
          className={`min-w-[3px] basis-0 rounded transition-[flex-grow] duration-300 ${SHARE_COLOUR[item.key]}`}
        />
      ))}
    </div>
    <ul className="grid gap-2">
      {shares.map((item) => (
        <li key={item.key} className="grid grid-cols-[12px_minmax(0,1fr)_auto_auto] items-baseline gap-2 text-sm">
          <span aria-hidden="true" className={`h-3 w-3 self-center rounded-[3px] ${SHARE_COLOUR[item.key]}`} />
          <span>{item.label}</span>
          <span className="min-w-[46px] text-right tabular-nums text-ink-soft">{item.percent}</span>
          <span className="min-w-[76px] whitespace-nowrap text-right font-semibold tabular-nums">
            {formatMoney(item.value)}
          </span>
        </li>
      ))}
    </ul>

    <Heading>{reliefsTitle}</Heading>
    <div className="grid gap-2.5">
      {reliefs.map((line) => (
        <Row key={line.label} {...line} />
      ))}
      {reliefs.length === 0 && <p className="text-[13px] text-ink-soft">{noReliefs}</p>}
    </div>

    <Heading>{employerTitle}</Heading>
    <div className="grid gap-2.5">
      {employerLines.map((line) => (
        <Row key={line.label} {...line} />
      ))}
      <div className="flex items-center gap-2 border-t border-line pt-2.5 text-sm font-bold">
        <span className="min-w-0 flex-1">{total.label}</span>
        <span className="flex-none whitespace-nowrap tabular-nums">{formatMoney(total.value)}</span>
        <CopyButton
          getText={() => formatForCopy(total.value)}
          label={copyValueLabel}
          copiedLabel={copiedLabel}
          className="-my-3 -mr-2.5"
        />
      </div>
    </div>

    {warning && (
      <div role="note" className="flex gap-2.5 rounded-xl bg-tint px-3.5 py-3 text-[13px]">
        <Info size={18} aria-hidden="true" className="mt-px flex-none text-accent" />
        <div>
          <strong className="block text-sm">{warning.title}</strong>
          <p>{warning.text}</p>
        </div>
      </div>
    )}

    <div className="flex flex-wrap gap-2">
      <CopyTextButton getText={getLink} label={copyLinkLabel} copiedLabel={copiedLabel} icon={Link2} />
      <CopyTextButton getText={getCalculation} label={copyCalcLabel} copiedLabel={copiedLabel} icon={Copy} />
    </div>
  </section>
);
