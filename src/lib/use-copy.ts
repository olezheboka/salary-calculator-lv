import { useCallback, useEffect, useRef, useState } from 'react';

import { copyText } from './clipboard';

const FEEDBACK_MS = 1600;

// Copies text and keeps `copied` true for a moment, so the button can confirm it.
export const useCopy = () => {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(async (text: string) => {
    const ok = await copyText(text);
    if (!ok) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), FEEDBACK_MS);
  }, []);

  return [copied, copy] as const;
};
