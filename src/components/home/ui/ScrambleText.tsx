'use client';

import { createElement, useEffect, useRef, type ElementType } from 'react';
import { useReducedMotion } from 'framer-motion';

/** The brand's signature motion: characters decrypt into place. Best on mono labels and short strings. */
export const SCRAMBLE_GLYPHS = '░▒▓<>/\\|_-=+*#%@&?:;~^ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';

export type ScrambleTextProps = {
  text: string;
  as?: ElementType;
  className?: string;
  /** 'inview' (default) runs once when 60% visible; 'mount' runs on load; 'hover' replays on pointer enter. */
  trigger?: 'inview' | 'mount' | 'hover';
  duration?: number;
  delay?: number;
  glyphs?: string;
};

function noise(text: string, glyphs: string) {
  let out = '';
  for (const ch of text) out += ch === ' ' ? ' ' : glyphs[(Math.random() * glyphs.length) | 0];
  return out;
}

export function ScrambleText({
  text,
  as = 'span',
  className,
  trigger = 'inview',
  duration = 900,
  delay = 0,
  glyphs = SCRAMBLE_GLYPHS,
}: ScrambleTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    let raf = 0;
    let running = false;
    const chars = Array.from(text);

    const run = () => {
      if (running) return;
      running = true;
      const start = performance.now() + delay;
      const resolveAt = chars.map((_, i) => (i / Math.max(1, chars.length)) * duration * 0.7 + Math.random() * duration * 0.3);
      const tick = (now: number) => {
        const t = now - start;
        if (t >= 0) {
          let out = '';
          let done = true;
          for (let i = 0; i < chars.length; i++) {
            const ch = chars[i];
            if (ch === ' ' || t >= resolveAt[i]) out += ch;
            else {
              done = false;
              out += glyphs[(Math.random() * glyphs.length) | 0];
            }
          }
          el.textContent = out;
          if (done) {
            running = false;
            return;
          }
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    let observer: IntersectionObserver | undefined;
    if (trigger === 'mount') {
      el.textContent = noise(text, glyphs);
      run();
    } else if (trigger === 'inview') {
      el.textContent = noise(text, glyphs);
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            observer?.disconnect();
            run();
          }
        },
        { threshold: 0.6 },
      );
      observer.observe(el);
    } else {
      el.addEventListener('pointerenter', run);
    }

    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      el.removeEventListener('pointerenter', run);
      el.textContent = text;
    };
  }, [text, trigger, duration, delay, glyphs, reduce]);

  return createElement(
    as,
    { className },
    <span className="nx-sr">{text}</span>,
    <span aria-hidden="true" ref={ref}>
      {text}
    </span>,
  );
}
