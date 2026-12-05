'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import { SectionHead } from './ui/SectionHead';
import { buildGraph } from './sections/graph';
import { CommitRow, TipsRow } from './sections/CommitRow';
import { SkillsGrid } from './sections/SkillsGrid';

export default function Experience() {
  const { rows, tips, laneCount } = useMemo(buildGraph, []);
  const [hot, setHot] = useState<number | null>(null);

  return (
    <section id="experience" className="nx-section" aria-labelledby="experience-title">
      <div className="nx-wrap">
        <SectionHead
          label="Experience"
          title={
            <>
              The work, in <em>commits</em>.
            </>
          }
          kicker="Overlapping roles run on parallel branches that fork from and merge back into main. Open a commit to read its diff."
          titleId="experience-title"
        />

        <div
          className="nx-xp"
          data-hot={hot ?? undefined}
          style={{ '--xp-lanes': laneCount } as CSSProperties}
        >
          <p className="nx-xp__cmd" aria-hidden="true">
            <span>$</span> git log --graph --all --decorate
          </p>
          <TipsRow tips={tips} />
          <ol className="nx-xp__log nx-bars" aria-label="Career history, newest first">
            {rows.map((row) => (
              <CommitRow key={row.id} row={row} onHot={setHot} />
            ))}
          </ol>
        </div>

        <SkillsGrid />
      </div>
    </section>
  );
}
