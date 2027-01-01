import { useEffect } from 'react';
import { animate, m, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';

import { formatMoney } from '../lib/format';

type Props = {
  value: number | undefined;
  className?: string;
};

export const AnimatedCounter = ({ value, className }: Props) => {
  const reduceMotion = useReducedMotion();
  const target = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  // Starts at the value itself, so the number does not count up from zero on page load.
  const count = useMotionValue(target);
  const text = useTransform(count, (latest) => formatMoney(latest));

  useEffect(() => {
    if (reduceMotion) {
      count.set(target);
      return;
    }
    const controls = animate(count, target, { duration: 0.32, ease: 'easeOut' });
    return controls.stop;
  }, [target, count, reduceMotion]);

  return <m.span className={className}>{text}</m.span>;
};
