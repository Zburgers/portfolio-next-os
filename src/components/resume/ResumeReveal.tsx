'use client';

import { useEffect } from 'react';

/**
 * Progressive in-view line-feed reveal (stepped one-line translate, see resume.css). Content is fully visible in server HTML; on mount, only elements
 * still below the fold are hidden, then revealed as they scroll in. Skipped for reduced motion.
 */
export function ResumeReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>('.nx-resume [data-rv]'));
    const vh = window.innerHeight;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.rv = 'in';
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );
    for (const el of els) {
      if (el.getBoundingClientRect().top > vh) {
        el.dataset.rv = 'out';
        io.observe(el);
      }
    }
    return () => io.disconnect();
  }, []);
  return null;
}
