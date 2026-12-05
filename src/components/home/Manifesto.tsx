'use client';

import { useMemo, useRef } from 'react';
import { MotionConfig, motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { profile } from '@/lib/profile';
import { SectionHead } from './ui/SectionHead';
import { Reveal } from './story/Reveal';
import { CountUp } from './story/CountUp';
import { useReducedMotionSafe } from './story/hooks';

/* Written from profile.summary. `key` phrases strike in the red ribbon as they print. */
const STATEMENT: { text: string; key?: boolean }[] = [
  { text: 'I ship backend systems, local-first software and applied AI tools. Then I test what happens when ' },
  { text: 'production gets weird', key: true },
  { text: ', and make sure it ' },
  { text: 'keeps working.', key: true },
];

/** `glue`: no space before this word (punctuation that opens a part, like the comma). */
type Word = { text: string; key: boolean; glue?: boolean };

function toWords(): Word[] {
  const words: Word[] = [];
  STATEMENT.forEach((part, i) => {
    // Glue only when neither side of the seam has whitespace, as in "weird" + ", and".
    const glued = i > 0 && !/\s$/.test(STATEMENT[i - 1].text) && !/^\s/.test(part.text);
    part.text.split(/\s+/).filter(Boolean).forEach((w, j) => words.push({ text: w, key: !!part.key, glue: glued && j === 0 }));
  });
  return words;
}

function ScrubWord({ word, index, total, progress, still }: { word: Word; index: number; total: number; progress: MotionValue<number>; still: boolean }) {
  const step = 1 / total;
  const start = index * step * 0.92;
  // Struck like a line printer: a word is blank paper, then a hard step to ink. No fades.
  const struck = useTransform(progress, (p) => (p >= start + step * 0.5 ? 1 : 0));
  const warm = useTransform(progress, (p) => (p >= start + step * 1.5 ? 1 : 0));

  if (!word.key) {
    return (
      <span className="nx-scrub__w nx-scrub__w--plain">
        <span className="nx-scrub__ghost" aria-hidden="true">
          {word.text}
        </span>
        <motion.span className="nx-scrub__base" style={{ opacity: still ? 1 : struck }}>
          {word.text}
        </motion.span>
      </span>
    );
  }
  return (
    <span className="nx-scrub__w nx-scrub__w--key">
      <span className="nx-scrub__ghost" aria-hidden="true">
        {word.text}
      </span>
      <motion.span className="nx-scrub__base" style={{ opacity: still ? 1 : struck }}>
        {word.text}
      </motion.span>
      <motion.span className="nx-scrub__warm" aria-hidden="true" style={{ opacity: still ? 1 : warm }}>
        {word.text}
      </motion.span>
    </span>
  );
}

function ScrubStatement() {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotionSafe();
  const words = useMemo(toWords, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.7'] });

  return (
    <span ref={ref} className="nx-scrub">
      {words.map((w, i) => (
        <span key={i}>
          <ScrubWord word={w} index={i} total={words.length} progress={scrollYProgress} still={reduce} />
          {i < words.length - 1 && !words[i + 1].glue ? ' ' : null}
        </span>
      ))}
    </span>
  );
}

export default function Manifesto() {
  return (
    <MotionConfig reducedMotion="user">
      <section id="about" className="nx-section nx-manifesto" aria-labelledby="about-title">
        <div className="nx-wrap">
          <SectionHead label="About" title={<ScrubStatement />} titleId="about-title" />

          <ul className="nx-wins" aria-label="Selected results">
            {profile.wins.map((win, i) => (
              <Reveal as="li" key={win.label} className="nx-win" delay={i * 0.08}>
                <span className="nx-win__tag nx-label">
                  <span className="nx-win__idx">{String(i + 1).padStart(2, '0')}</span>
                  {win.context}
                </span>
                <CountUp value={win.value} className="nx-win__value" />
                <span className="nx-win__label">{win.label}</span>
              </Reveal>
            ))}
          </ul>

          <div className="nx-now">
            <Reveal className="nx-now__head">
              <h3 className="nx-label">Now</h3>
              <p className="nx-now__kicker">What I’m on right now.</p>
            </Reveal>
            <ul className="nx-now__list">
              {profile.now.map((line, i) => (
                <Reveal as="li" key={line} className="nx-now__item" delay={i * 0.06} y={16}>
                  <span className="nx-now__mark" aria-hidden="true">
                    →
                  </span>
                  <span>{line}</span>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
