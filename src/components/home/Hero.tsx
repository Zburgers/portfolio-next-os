/* The hero. Copy is server-rendered (so the headline is in the first paint and in the
   HTML for crawlers); the sky, the moon and the status line hydrate around it. */
import Link from 'next/link';
import { ArrowDown } from 'lucide-react';
import { profile } from '@/lib/profile';
import { ScrambleText } from './ui/ScrambleText';
import HeroStage from './ascii/HeroStage';
import { HeroClock, HeroNow } from './ascii/HeroStatus';

const city = profile.location.split(',')[0].trim();
const label = `${profile.name} · ${profile.title} · ${city}`;

/** Each word rises out of its own mask; the last two are struck in the accent. */
const LEAD = ['I', 'build', 'the', 'parts', 'that'];
const ACCENT = ['keep', 'working.'];

function Word({ word, i }: { word: string; i: number }) {
  return (
    <span className="nx-hero__w">
      <span className="nx-hero__wi" style={{ ['--i' as string]: i }}>
        {word}
      </span>
    </span>
  );
}

export default function Hero() {
  return (
    <section id="top" className="nx-hero" aria-labelledby="hero-title">
      <HeroStage
        status={
          <>
            <HeroNow items={profile.now} />
            <HeroClock />
          </>
        }
      >
        <ScrambleText as="p" className="nx-label nx-hero__label" text={label} trigger="mount" duration={1100} delay={120} />
        <h1 id="hero-title" className="nx-display nx-hero__title">
          {LEAD.map((w, i) => (
            <span key={w}>
              <Word word={w} i={i} />{' '}
            </span>
          ))}
          <em>
            <Word word={ACCENT[0]} i={LEAD.length} />{' '}
            <Word word={ACCENT[1]} i={LEAD.length + 1} />
          </em>
        </h1>
        <p className="nx-lede nx-hero__lede">{profile.summary}</p>
        <div className="nx-hero__ctas">
          <a className="nx-btn nx-btn--primary" href="#work">
            See the work
            <ArrowDown size={14} strokeWidth={1.75} aria-hidden="true" />
          </a>
          <Link className="nx-btn" href="/resume">
            Résumé
          </Link>
          <a className="nx-btn nx-hero__ghost" href="#terminal" aria-keyshortcuts="`">
            Open the terminal
            <kbd className="nx-kbd nx-hero__kbd" aria-hidden="true">
              `
            </kbd>
          </a>
        </div>
      </HeroStage>
    </section>
  );
}
