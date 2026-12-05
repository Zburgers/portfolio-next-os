'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
/** Stepped easing: n discrete jumps, the way a platen advances. */
const steps = (n: number) => (t: number) => (t >= 1 ? 1 : Math.floor(t * n) / n);

/**
 * The one entrance used across the story: a line feed. The block steps up into place in a few
 * hard increments, once, like paper advancing under the print head.
 * Wrap the subtree in <MotionConfig reducedMotion="user"> so reduced motion becomes a plain fade.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  as = 'div',
}: {
  children: ReactNode;
  className?: string;
  /** Seconds. Keep stagger steps at or below 0.08. */
  delay?: number;
  y?: number;
  as?: 'div' | 'li' | 'p';
}) {
  const Comp = as === 'li' ? motion.li : as === 'p' ? motion.p : motion.div;
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y: Math.min(y, 16) }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.3, ease: steps(4), delay: Math.min(delay, 0.4) }}
    >
      {children}
    </Comp>
  );
}
