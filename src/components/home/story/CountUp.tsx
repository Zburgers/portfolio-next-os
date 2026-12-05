'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotionSafe } from './hooks';

type Token = { text: string; num?: { value: number; decimals: number; group: boolean } };

const NUMBER = /\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g;

function tokenize(value: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const match of value.matchAll(NUMBER)) {
    const index = match.index ?? 0;
    if (index > last) tokens.push({ text: value.slice(last, index) });
    const raw = match[0];
    tokens.push({
      text: raw,
      num: {
        value: Number.parseFloat(raw.replace(/,/g, '')),
        decimals: (raw.split('.')[1] ?? '').length,
        group: raw.includes(','),
      },
    });
    last = index + raw.length;
  }
  if (last < value.length) tokens.push({ text: value.slice(last) });
  return tokens;
}

const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * Counts the numbers inside a free-form stat string once it scrolls into view, keeping every
 * non-numeric character ("%", " ms", "→") in place. "a → b" reads as a change: `a` stays put and
 * `b` counts from `a` to its value. The final string reserves the width, so nothing reflows.
 */
export function CountUp({ value, className, duration = 1600 }: { value: string; className?: string; duration?: number }) {
  const liveRef = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotionSafe();

  useEffect(() => {
    const el = liveRef.current;
    if (!el || reduce) return;
    const tokens = tokenize(value);
    const nums = tokens.filter((t) => t.num);
    if (!nums.length) return;

    const isChange = value.includes('→') && nums.length >= 2;
    const from = (t: Token, i: number) => (isChange ? (i === 0 ? t.num!.value : nums[0].num!.value) : 0);
    const format = (n: number, t: Token) =>
      n.toLocaleString('en-US', {
        minimumFractionDigits: t.num!.decimals,
        maximumFractionDigits: t.num!.decimals,
        useGrouping: t.num!.group || (isChange && nums[0].num!.group),
      });
    const frame = (p: number) => {
      let numIndex = 0;
      return tokens
        .map((t) => {
          if (!t.num) return t.text;
          const start = from(t, numIndex++);
          return format(start + (t.num.value - start) * p, t);
        })
        .join('');
    };

    let raf = 0;
    el.textContent = frame(0);
    const run = () => {
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        el.textContent = p >= 1 ? value : frame(expoOut(p));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          run();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = value;
    };
  }, [value, reduce, duration]);

  return (
    <span className={['nx-count', className].filter(Boolean).join(' ')}>
      <span className="nx-sr">{value}</span>
      <span className="nx-count__ghost" aria-hidden="true">
        {value}
      </span>
      <span className="nx-count__live" aria-hidden="true" ref={liveRef}>
        {value}
      </span>
    </span>
  );
}
