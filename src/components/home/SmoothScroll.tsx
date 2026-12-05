'use client';

/* Lenis smooth scroll for the homepage. `anchors: true` lets in-page links (#work, #contact…)
   glide instead of being blocked; Lenis honours each section's scroll-margin-top.
   Off entirely under reduced motion. Nested scrollers opt out with `data-lenis-prevent`. */
import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import { useReducedMotionSafe } from './story/hooks';

const OPTIONS = { anchors: true, lerp: 0.1 } as const;

export default function SmoothScroll() {
  const reduce = useReducedMotionSafe();
  if (reduce) return null;
  return <ReactLenis root options={OPTIONS} />;
}
