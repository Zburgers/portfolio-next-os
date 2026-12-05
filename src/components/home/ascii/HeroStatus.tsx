'use client';

/* The hero's colophon line: what I'm on right now (cycling, decrypting between items)
   and the time in Delhi. Both are client-only; the server renders stable placeholders. */

import { useEffect, useRef, useState } from 'react';
import { ScrambleText } from '../ui/ScrambleText';

const CYCLE_MS = 5200;

const istFormat = () =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

export function HeroNow({ items }: { items: readonly string[] }) {
  const [index, setIndex] = useState(0);
  const holdRef = useRef(false);

  useEffect(() => {
    if (items.length < 2) return;
    const id = window.setInterval(() => {
      if (holdRef.current || document.hidden) return;
      setIndex((i) => (i + 1) % items.length);
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, [items.length]);

  const hold = (on: boolean) => () => {
    holdRef.current = on;
  };

  return (
    <p
      className="nx-hero__now"
      onPointerEnter={hold(true)}
      onPointerLeave={hold(false)}
      onFocus={hold(true)}
      onBlur={hold(false)}
    >
      <span className="nx-live" aria-hidden="true" />
      <span className="nx-label nx-hero__nowKey">Now</span>
      <span className="nx-hero__nowText" aria-live="off">
        <ScrambleText text={items[index] ?? ''} trigger="mount" duration={720} />
      </span>
    </p>
  );
}

export function HeroClock() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const fmt = istFormat();
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 10_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <p className="nx-label nx-hero__clock">
      Delhi <span aria-hidden="true">·</span>{' '}
      <time className="nx-hero__time" suppressHydrationWarning>
        {time ?? '--:--'}
      </time>{' '}
      IST
    </p>
  );
}
