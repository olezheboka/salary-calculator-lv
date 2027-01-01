import { Check, Copy } from 'lucide-react';

import { useCopy } from '../lib/use-copy';

type Props = {
  // Read at the moment of the click, so the copied text is always the current one.
  getText: () => string;
  label: string;
  copiedLabel: string;
  // For a button that sits on the blue result card.
  onAccent?: boolean;
  className?: string;
};

export const CopyButton = ({ getText, label, copiedLabel, onAccent = false, className = '' }: Props) => {
  const [copied, copy] = useCopy();
  const Icon = copied ? Check : Copy;
  // No plate at rest: the icon is a quiet companion of the number. The plate appears on hover
  // and on press, where it tells the user that the click landed.
  const tone = onAccent
    ? `hover:bg-white/15 hover:text-white active:bg-white/25 ${copied ? 'text-white' : 'text-white/80'}`
    : `hover:bg-field hover:text-accent-strong active:bg-seg ${copied ? 'text-accent-strong' : 'text-ink-soft'}`;

  return (
    <button
      type="button"
      aria-label={copied ? copiedLabel : label}
      title={copied ? copiedLabel : label}
      onClick={() => void copy(getText())}
      className={`grid h-11 w-11 flex-none place-items-center rounded-xl transition-colors ${tone} ${className}`}
    >
      <Icon size={18} aria-hidden="true" />
    </button>
  );
};

type TextProps = {
  getText: () => string;
  label: string;
  copiedLabel: string;
  icon: typeof Copy;
};

// A button with a caption, for copying the link or the whole calculation.
export const CopyTextButton = ({ getText, label, copiedLabel, icon: Icon }: TextProps) => {
  const [copied, copy] = useCopy();
  const Shown = copied ? Check : Icon;

  return (
    <button
      type="button"
      onClick={() => void copy(getText())}
      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-tint px-4 text-sm font-semibold text-accent-strong transition-colors hover:bg-[#e0eaff]"
    >
      <Shown size={18} aria-hidden="true" />
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
};
