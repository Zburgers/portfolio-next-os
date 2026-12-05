'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import type { Project } from '@/lib/projects';
import { AsciiReveal } from './ascii/AsciiReveal';
import { AsciiPlaceholder } from './story/AsciiPlaceholder';
import { EASE_IO, EASE_OUT, useFocusTrap, useScrollLock } from './story/hooks';

const pad = (n: number) => String(n).padStart(2, '0');

function Panel({
  project,
  index,
  total,
  onClose,
  onStep,
}: {
  project: Project;
  index: number;
  total: number;
  onClose: () => void;
  onStep: (delta: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  useScrollLock(true);
  useFocusTrap(ref, true, onClose);

  // Each project starts at the top of the sheet.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [project.name]);

  const titleId = 'nx-sheet-title';
  const meta = [project.year, project.status].filter(Boolean).join(' · ');

  return (
    <div className="nx-sheet" data-lenis-prevent>
      <motion.div
        className="nx-sheet__backdrop"
        onClick={onClose}
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.5, ease: EASE_OUT } }}
        exit={{ opacity: 0, transition: { duration: 0.3, ease: EASE_IO } }}
      />
      <motion.div
        ref={ref}
        className="nx-sheet__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        initial={{ x: '104%' }}
        animate={{ x: '0%', transition: { duration: 0.42, ease: EASE_OUT } }}
        exit={{ x: '104%', transition: { duration: 0.28, ease: EASE_IO } }}
      >
        <div className="nx-sheet__bar">
          <span className="nx-label">
            <span className="nx-signal">{pad(index + 1)}</span> / {pad(total)} · Project
          </span>
          <div className="nx-sheet__bar-actions">
            <button type="button" className="nx-sheet__icon" onClick={() => onStep(-1)} aria-label="Previous project">
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
            <button type="button" className="nx-sheet__icon" onClick={() => onStep(1)} aria-label="Next project">
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <button type="button" className="nx-sheet__icon nx-sheet__close" onClick={onClose} aria-label="Close project details" data-autofocus>
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="nx-sheet__scroll" ref={scrollRef} data-lenis-prevent>
          <motion.article
            key={project.name}
            className="nx-sheet__body"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2, ease: 'linear', delay: 0.1 } }}
          >
            <figure className="nx-sheet__media">
              {project.image ? (
                <AsciiReveal src={project.image} alt={project.imageAlt ?? `${project.name} screenshot`} trigger="inview" aspect={16 / 10} className="nx-sheet__img" />
              ) : (
                <AsciiPlaceholder name={project.name} caption={project.category} />
              )}
            </figure>

            <header className="nx-sheet__head">
              <p className="nx-label">{project.category}</p>
              <h2 id={titleId} className="nx-display nx-sheet__title">
                {project.name}
              </h2>
            </header>

            <p className="nx-lede nx-sheet__desc">{project.description}</p>

            <dl className="nx-sheet__facts">
              <div>
                <dt className="nx-label">Stack</dt>
                <dd>
                  <ul className="nx-chips">
                    {project.techStack.map((t) => (
                      <li key={t} className="nx-chip">
                        {t}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
              {meta ? (
                <div>
                  <dt className="nx-label">Status</dt>
                  <dd className="nx-sheet__meta">{meta}</dd>
                </div>
              ) : null}
              {project.imageSource && project.image ? (
                <div>
                  <dt className="nx-label">Image</dt>
                  <dd className="nx-sheet__meta">{project.imageSource.charAt(0) + project.imageSource.slice(1).toLowerCase()}</dd>
                </div>
              ) : null}
            </dl>

            <div className="nx-sheet__links">
              {project.liveUrl ? (
                <a className="nx-btn nx-btn--primary" href={project.liveUrl} target="_blank" rel="noreferrer">
                  Live site <ArrowUpRight size={15} aria-hidden="true" />
                  <span className="nx-sr"> (opens in a new tab)</span>
                </a>
              ) : null}
              {project.githubUrl ? (
                <a className={project.liveUrl ? 'nx-btn' : 'nx-btn nx-btn--primary'} href={project.githubUrl} target="_blank" rel="noreferrer">
                  Repository <ArrowUpRight size={15} aria-hidden="true" />
                  <span className="nx-sr"> (opens in a new tab)</span>
                </a>
              ) : null}
              {!project.liveUrl && !project.githubUrl ? <p className="nx-sheet__meta">No public link for this one.</p> : null}
            </div>

            <a className="nx-sheet__os nx-label" href="/os">
              Browse the source in the desktop OS <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </motion.article>
        </div>
      </motion.div>
    </div>
  );
}

/** Accessible side sheet for one project. Pass `project={null}` to close. */
export default function ProjectSheet({
  project,
  index,
  total,
  onClose,
  onStep,
}: {
  project: Project | null;
  index: number;
  total: number;
  onClose: () => void;
  onStep: (delta: number) => void;
}) {
  return (
    <AnimatePresence>
      {project ? <Panel key="sheet" project={project} index={index} total={total} onClose={onClose} onStep={onStep} /> : null}
    </AnimatePresence>
  );
}
