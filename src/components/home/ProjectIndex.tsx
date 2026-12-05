'use client';

import { useState, type PointerEvent } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { projects } from '@/lib/projects';
import { Reveal } from './story/Reveal';
import { useMediaQuery } from './story/hooks';

const pad = (n: number) => String(n).padStart(2, '0');
const PREVIEW_W = 360;

/** "Everything else": every project as an index. Rows open the project sheet. */
export default function ProjectIndex({ onOpen }: { onOpen: (index: number) => void }) {
  const canPreview = useMediaQuery('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
  const [hovered, setHovered] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 320, damping: 34, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 320, damping: 34, mass: 0.5 });

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    const flip = event.clientX > window.innerWidth * 0.58;
    x.set(flip ? event.clientX - PREVIEW_W - 32 : event.clientX + 32);
    y.set(event.clientY);
  };

  const showing = canPreview && hovered !== null && !!projects[hovered]?.image;

  return (
    <div className="nx-index" id="index">
      <Reveal className="nx-index__head">
        <h3 className="nx-display nx-index__title">Everything else</h3>
        <p className="nx-label">
          {projects.length} projects <span aria-hidden="true">·</span> select a row for the details
        </p>
      </Reveal>

      <div className="nx-index__table-wrap" onPointerMove={canPreview ? onMove : undefined} onPointerLeave={() => setHovered(null)}>
        <table className="nx-index__table">
          <caption className="nx-sr">All projects. Each name opens a details panel.</caption>
          <thead>
            <tr>
              <th scope="col" className="nx-index__c-num">
                No.
              </th>
              <th scope="col">Project</th>
              <th scope="col" className="nx-index__c-cat">
                Category
              </th>
              <th scope="col" className="nx-index__c-stack">
                Stack
              </th>
              <th scope="col" className="nx-index__c-year">
                Year
              </th>
              <th scope="col" className="nx-index__c-links">
                <span className="nx-sr">Links</span>
              </th>
            </tr>
          </thead>
          <tbody className="nx-bars">
            {projects.map((p, i) => {
              const when = [p.year, p.status].filter(Boolean).join(' · ') || '–';
              return (
                <tr
                  key={p.name}
                  className="nx-index__row"
                  data-active={hovered === i || undefined}
                  onClick={() => onOpen(i)}
                  onPointerEnter={() => setHovered(i)}
                >
                  <td className="nx-index__c-num">{pad(i + 1)}</td>
                  <th scope="row" className="nx-index__c-name">
                    <button
                      type="button"
                      className="nx-index__name"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpen(i);
                      }}
                      onFocus={() => setHovered(null)}
                    >
                      <span className="nx-index__name-text">{p.name}</span>
                      <span className="nx-sr">, open details</span>
                    </button>
                    <span className="nx-index__cat-inline">{p.category}</span>
                  </th>
                  <td className="nx-index__c-cat">{p.category}</td>
                  <td className="nx-index__c-stack">{p.techStack.slice(0, 3).join(' · ')}</td>
                  <td className="nx-index__c-year">{when}</td>
                  <td className="nx-index__c-links">
                    <span className="nx-index__links">
                      {p.liveUrl ? (
                        <a href={p.liveUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                          Live <ArrowUpRight size={12} aria-hidden="true" />
                          <span className="nx-sr"> site for {p.name} (opens in a new tab)</span>
                        </a>
                      ) : null}
                      {p.githubUrl ? (
                        <a href={p.githubUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                          Code <ArrowUpRight size={12} aria-hidden="true" />
                          <span className="nx-sr"> for {p.name} on GitHub (opens in a new tab)</span>
                        </a>
                      ) : null}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {canPreview ? (
        <motion.div className="nx-index__preview" style={{ x: sx, y: sy }} aria-hidden="true" data-on={showing || undefined}>
          <div className="nx-index__preview-frame">
            {projects.map((p, i) =>
              p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={p.name} src={p.image} alt="" width={PREVIEW_W} height={225} decoding="async" data-on={hovered === i || undefined} />
              ) : null,
            )}
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}
