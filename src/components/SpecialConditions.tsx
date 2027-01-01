import type { ReactNode } from 'react';
import { Check, ChevronDown, Info } from 'lucide-react';

import type { Translations } from '../i18n/translations';
import type { DisabilityGroup, PensionType } from '../lib/tax/types';

type TileProps = {
  title: string;
  // What choosing this tile changes: the tax rate or the size of the relief.
  effect: string;
  selected: boolean;
  onSelect: () => void;
  className?: string;
};

const Tile = ({ title, effect, selected, onSelect, className = '' }: TileProps) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onSelect}
    className={`relative grid min-h-[58px] w-full min-w-0 content-center gap-px rounded-[14px] border-[1.5px] px-3 py-2.5 text-left transition-colors hover:border-accent ${
      selected ? 'border-accent bg-tint' : 'border-line bg-white'
    } ${className}`}
  >
    {/* Only the title makes room for the check mark; the caption uses the full width. */}
    <span className="pr-6 text-sm font-semibold [text-wrap:balance]">{title}</span>
    <span className="text-[13px] text-ink-soft [text-wrap:balance]">{effect}</span>
    <span
      aria-hidden="true"
      className={`absolute right-2.5 top-2.5 grid h-[18px] w-[18px] place-items-center rounded-full bg-accent text-white transition-opacity ${
        selected ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <Check size={12} strokeWidth={3} />
    </span>
  </button>
);

const Group = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="grid min-w-0 gap-2">
    <span className="text-[13px] font-semibold text-ink-soft">{label}</span>
    {children}
  </div>
);

const Note = ({ children }: { children: ReactNode }) => (
  <p className="flex items-start gap-2 text-[13px] text-ink-soft">
    <Info size={18} aria-hidden="true" className="mt-px flex-none text-accent" />
    <span>{children}</span>
  </p>
);

type Effects = {
  pension: Record<PensionType, string>;
  disability: Record<DisabilityGroup, string>;
  repressed: { no: string; yes: string };
};

type Props = {
  t: Translations;
  pension: PensionType;
  disability: DisabilityGroup;
  repressed: boolean;
  onPension: (value: PensionType) => void;
  onDisability: (value: DisabilityGroup) => void;
  onRepressed: (value: boolean) => void;
  effects: Effects;
  // The pensioner minimum replaces the usual non-taxable minimum.
  showSpecialNote: boolean;
  // Reliefs are chosen, but without a tax book they are not applied.
  showNoBookNote: boolean;
};

const PENSIONS: PensionType[] = ['none', 'old_age', 'service'];
const GROUPS: DisabilityGroup[] = ['none', '1', '2', '3'];

export const SpecialConditions = ({
  t,
  pension,
  disability,
  repressed,
  onPension,
  onDisability,
  onRepressed,
  effects,
  showSpecialNote,
  showNoBookNote,
}: Props) => {
  const activeCount = (pension !== 'none' ? 1 : 0) + (disability !== 'none' ? 1 : 0) + (repressed ? 1 : 0);
  const pensionTitle: Record<PensionType, string> = { none: t.pension_none, old_age: t.old_age, service: t.service };

  return (
    <div className="conditions grid min-w-0 gap-3 border-t border-line pt-[18px]">
      <div>
        <h2 className="flex items-center gap-2 text-[15px] font-bold">
          {t.special_title}
          {activeCount > 0 && (
            <span className="inline-grid h-[22px] min-w-[22px] place-items-center rounded-full bg-accent px-1.5 text-xs font-bold text-white">
              {activeCount}
            </span>
          )}
        </h2>
        <p className="text-[13px] text-ink-soft">{t.special_apply}</p>
      </div>

      <Group label={t.pension}>
        <div role="group" aria-label={t.pension} className="tiles tiles-3">
          {PENSIONS.map((value) => (
            <Tile
              key={value}
              title={pensionTitle[value]}
              effect={effects.pension[value]}
              selected={pension === value}
              onSelect={() => onPension(value)}
            />
          ))}
        </div>
      </Group>

      <Group label={t.disability}>
        <div role="group" aria-label={t.disability} className="tiles tiles-4">
          {GROUPS.map((value) => (
            <Tile
              key={value}
              title={value === 'none' ? t.none : t.group[value]}
              effect={effects.disability[value]}
              selected={disability === value}
              onSelect={() => onDisability(value)}
            />
          ))}
        </div>
      </Group>

      <Group label={t.status}>
        {/* Two tiles like the groups above, so "no status" is a visible choice too. In three
            columns the second tile spans two of them. */}
        <div role="group" aria-label={t.status} className="tiles tiles-3">
          <Tile title={t.none} effect={effects.repressed.no} selected={!repressed} onSelect={() => onRepressed(false)} />
          <Tile
            title={t.status_label}
            effect={effects.repressed.yes}
            selected={repressed}
            onSelect={() => onRepressed(true)}
            className="tile-wide"
          />
        </div>
        <details className="group">
          <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-1.5 text-[13px] font-semibold text-accent-strong">
            {t.status_info}
            <ChevronDown size={16} aria-hidden="true" className="transition-transform group-open:rotate-180" />
          </summary>
          <div className="grid gap-3 rounded-[14px] bg-field p-4 text-[13px] leading-relaxed">
            {[
              { title: t.tooltip.title1, text: t.tooltip.desc1, list: t.tooltip.list1 },
              { title: t.tooltip.title2, text: t.tooltip.desc2, list: t.tooltip.list2 },
            ].map((block) => (
              <div key={block.title}>
                <h3 className="font-bold">{block.title}</h3>
                <p className="text-ink-soft">{block.text}</p>
                <ul className="mt-1 list-disc space-y-1 pl-4 marker:text-accent">
                  {block.list.map((item) => (
                    <li key={item.b}>
                      <span className="font-semibold">{item.b}</span> <span className="text-ink-soft">{item.t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      </Group>

      {showSpecialNote && <Note>{t.special_note}</Note>}
      {showNoBookNote && <Note>{t.special_no_book}</Note>}
    </div>
  );
};
