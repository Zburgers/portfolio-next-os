'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { MotionConfig, motion, useMotionValue, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useLenis } from 'lenis/react';
import { ArrowDown, ArrowRight, Plus } from 'lucide-react';
import { projects, type Project } from '@/lib/projects';
import { SectionHead } from './ui/SectionHead';
import { AsciiReveal } from './ascii/AsciiReveal';
import { AsciiPlaceholder } from './story/AsciiPlaceholder';
import { Reveal } from './story/Reveal';
import { RAIL_QUERY, useMediaQuery } from './story/hooks';
import ProjectIndex from './ProjectIndex';
import ProjectSheet from './ProjectSheet';

const pad = (n: number) => String(n).padStart(2, '0');

/** Featured projects first; topped up in list order so the rail always carries six. */
function pickRail(): Project[] {
  const featured = projects.filter((p) => p.featured);
  if (featured.length >= 6) return featured;
  const rest = projects.filter((p) => !p.featured);
  return [...featured, ...rest].slice(0, 6);
}
const RAIL = pickRail();

function firstSentence(text: string) {
  const match = text.match(/^.*?[.!?](?=\s|$)/);
  return (match ? match[0] : text).trim();
}

function Slide({ project, index, onOpen, drift }: { project: Project; index: number; onOpen: () => void; drift?: MotionValue<string> }) {
  return (
    <article className="nx-slide" aria-labelledby={`nx-slide-${index}`}>
      <figure className="nx-slide__media" onClick={onOpen}>
        <motion.div className="nx-slide__parallax" style={drift ? { x: drift, scale: 1.08 } : undefined}>
          {project.image ? (
            <AsciiReveal src={project.image} alt={project.imageAlt ?? `${project.name} screenshot`} trigger="inview" aspect={16 / 10} className="nx-slide__img" />
          ) : (
            <AsciiPlaceholder name={project.name} caption="No screenshot yet. The source is public" />
          )}
        </motion.div>
        <figcaption className="nx-slide__fig nx-label" aria-hidden="true">
          Fig. {pad(index + 1)}
        </figcaption>
      </figure>
      <div className="nx-slide__meta">
        <div className="nx-slide__row nx-label">
          <span>
            <span className="nx-signal">{pad(index + 1)}</span>
            <span className="nx-slide__of">/{pad(RAIL.length)}</span>
          </span>
          <span className="nx-slide__cat">{project.category}</span>
        </div>
        <h3 className="nx-display nx-slide__name" id={`nx-slide-${index}`}>
          {project.name}
        </h3>
        <p className="nx-slide__desc">{firstSentence(project.description)}</p>
        <div className="nx-slide__foot">
          <ul className="nx-chips" aria-label="Stack">
            {project.techStack.slice(0, 4).map((t) => (
              <li key={t} className="nx-chip">
                {t}
              </li>
            ))}
          </ul>
          <button type="button" className="nx-slide__more" onClick={onOpen}>
            Read more
            <span className="nx-sr"> about {project.name}</span>
            <Plus size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function WorkRail() {
  const lenis = useLenis();
  const railMode = useMediaQuery(RAIL_QUERY);
  const railRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const distance = useMotionValue(0);
  const pitch = useRef(1);
  const [railHeight, setRailHeight] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // Measure how far the track has to travel. ResizeObserver only — nothing reads layout on scroll.
  useEffect(() => {
    if (!railMode) {
      distance.set(0);
      setRailHeight(null);
      return;
    }
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!track || !viewport) return;
    const measure = () => {
      const d = Math.max(0, track.scrollWidth - viewport.clientWidth);
      const cells = track.children;
      pitch.current = cells.length > 1 ? (cells[1] as HTMLElement).offsetLeft - (cells[0] as HTMLElement).offsetLeft || 1 : 1;
      distance.set(d);
      setRailHeight(d + viewport.clientHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    ro.observe(viewport);
    return () => ro.disconnect();
  }, [railMode, distance]);

  const { scrollYProgress } = useScroll({ target: railRef, offset: ['start start', 'end end'] });
  const x = useTransform([scrollYProgress, distance], ([p, d]: number[]) => -p * d);
  const drift = useTransform(scrollYProgress, [0, 1], ['3%', '-3%']);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    if (!railMode) return;
    setCurrent(Math.min(RAIL.length - 1, Math.max(0, Math.round((p * distance.get()) / pitch.current))));
  });

  // Keyboard users tabbing into an off-screen slide: scroll the page to where that slide is in view.
  const onFocusSlide = useCallback(
    (index: number) => {
      if (!railMode) return;
      const rail = railRef.current;
      const track = trackRef.current;
      const slide = track?.children[index] as HTMLElement | undefined;
      if (!rail || !track || !slide) return;
      const padLeft = Number.parseFloat(getComputedStyle(track).paddingLeft) || 0;
      const shift = Math.min(distance.get(), Math.max(0, slide.offsetLeft - padLeft));
      const top = rail.getBoundingClientRect().top + window.scrollY + shift;
      if (lenis) lenis.scrollTo(top);
      else window.scrollTo({ top });
    },
    [railMode, distance, lenis],
  );

  const open = useCallback((p: Project) => setOpenIndex(projects.indexOf(p)), []);
  const step = useCallback((delta: number) => setOpenIndex((i) => (i === null ? i : (i + delta + projects.length) % projects.length)), []);

  const railStyle = railHeight ? ({ '--nx-rail-h': `${railHeight}px` } as CSSProperties) : undefined;

  return (
    <MotionConfig reducedMotion="user">
      <section id="work" className="nx-section nx-work" aria-labelledby="work-title">
        <div className="nx-wrap">
          <Reveal>
            <SectionHead
              label="Selected work"
              title={
                <>
                  Selected <em>work</em>
                </>
              }
              kicker={`${RAIL.length} projects I’d show you first: systems, local-first desktop apps and research. Open any of them for the full story, or scan the complete index below.`}
              titleId="work-title"
            />
          </Reveal>
        </div>

        <div className="nx-rail" ref={railRef} style={railStyle} data-rail={railMode || undefined}>
          <div className="nx-rail__viewport" ref={viewportRef}>
            <motion.div className="nx-rail__track" ref={trackRef} style={railMode ? { x } : undefined}>
              {RAIL.map((p, i) => (
                <div key={p.name} className="nx-rail__cell" onFocusCapture={() => onFocusSlide(i)}>
                  {railMode ? (
                    <Slide project={p} index={i} onOpen={() => open(p)} drift={drift} />
                  ) : (
                    <Reveal>
                      <Slide project={p} index={i} onOpen={() => open(p)} />
                    </Reveal>
                  )}
                </div>
              ))}
              <div className="nx-rail__cell nx-rail__end">
                <p className="nx-label">End of the highlights</p>
                <p className="nx-display nx-rail__end-title">
                  {projects.length - RAIL.length} more in the index.
                </p>
                <a href="#index" className="nx-btn">
                  Everything else <ArrowDown size={14} aria-hidden="true" />
                </a>
              </div>
            </motion.div>

            <div className="nx-rail__hud" aria-hidden="true">
              <span className="nx-label nx-rail__count">
                <span className="nx-signal">{pad(current + 1)}</span> / {pad(RAIL.length)}
              </span>
              <span className="nx-rail__bar">
                <motion.span className="nx-rail__bar-fill" style={{ scaleX: scrollYProgress }} />
              </span>
              <span className="nx-label nx-rail__hint">
                Feed <ArrowRight size={12} />
              </span>
            </div>
          </div>
        </div>

        <div className="nx-wrap">
          <ProjectIndex onOpen={setOpenIndex} />
        </div>

        <ProjectSheet
          project={openIndex === null ? null : projects[openIndex]}
          index={openIndex ?? 0}
          total={projects.length}
          onClose={() => setOpenIndex(null)}
          onStep={step}
        />
      </section>
    </MotionConfig>
  );
}
