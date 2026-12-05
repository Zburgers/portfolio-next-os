'use client';

import { Fragment, useId, useRef, useState, type CSSProperties } from 'react';
import { useInView } from 'framer-motion';
import { useReducedMotionSafe } from '../story/hooks';
import { profile } from '@/lib/profile';
import { certSlug, type GraphRow, type LaneSeg } from './graph';

/** Geometry shared with home-sections.css (--xp-lw, --xp-ch). */
const LW = 22;
const CH = 28;

function Lanes({ segs, curve }: { segs: LaneSeg[]; curve: GraphRow['curve'] }) {
  const branch = curve ? segs[curve.lane]?.branch : null;
  const W = curve ? curve.lane * LW : 0;
  return (
    <>
      {segs.map((s, l) =>
        s.seg === 'none' ? null : (
          <span
            key={l}
            className="nx-xp__ln"
            data-seg={s.seg}
            data-lane={l}
            data-b={s.branch ?? 'm'}
            style={{ '--lane': l, '--d': `${l * 90}ms` } as CSSProperties}
          />
        ),
      )}
      {curve ? (
        <svg
          className="nx-xp__curve"
          data-b={branch ?? 'm'}
          width={W}
          height={CH}
          viewBox={`0 0 ${W} ${CH}`}
          aria-hidden="true"
          focusable="false"
        >
          <path
            pathLength={1}
            d={
              curve.dir === 'fork'
                ? `M${W} 0 C${W} ${CH * 0.55} 0 ${CH * 0.45} 0 ${CH}`
                : `M0 0 C0 ${CH * 0.55} ${W} ${CH * 0.45} ${W} ${CH}`
            }
          />
        </svg>
      ) : null}
    </>
  );
}

/** Decorative top of the log: the open lanes end in rings at "now". */
export function TipsRow({ tips }: { tips: { lane: number; branch: number | null }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const seen = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  return (
    <div ref={ref} className="nx-xp__row nx-xp__row--tips" data-in={reduce || seen} aria-hidden="true">
      {tips.map((t) => {
        const b = t.branch ?? 'm';
        return (
          <Fragment key={t.lane}>
            <span
              className="nx-xp__ln"
              data-seg="lower"
              data-lane={t.lane}
              data-b={b}
              style={{ '--lane': t.lane, '--d': `${t.lane * 90}ms` } as CSSProperties}
            />
            <span
              className="nx-xp__node"
              data-kind="tip"
              data-lane={t.lane}
              data-b={b}
              style={{ '--lane': t.lane } as CSSProperties}
            />
          </Fragment>
        );
      })}
      <div className="nx-xp__meta">
        <span className="nx-xp__period">now</span>
      </div>
      <div className="nx-xp__body">
        <p className="nx-xp__merge">HEAD → main</p>
      </div>
    </div>
  );
}

function norm(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

export function CommitRow({ row, onHot }: { row: GraphRow; onHot: (branch: number | null) => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const reduce = useReducedMotionSafe();
  const seen = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const e = row.exp;

  const style = { '--lane': row.lane } as CSSProperties;
  const handlers = {
    onPointerEnter: () => onHot(row.branch),
    onPointerLeave: () => onHot(null),
    onFocus: () => onHot(row.branch),
    onBlur: () => onHot(null),
  };

  const node = (
    <span className="nx-xp__node" data-kind={row.kind} data-lane={row.lane} data-b={row.branch ?? 'm'} style={style} aria-hidden="true" />
  );

  if (row.kind === 'merge' && e) {
    return (
      <li ref={ref} className="nx-xp__row" data-kind="merge" data-in={reduce || seen} {...handlers}>
        <Lanes segs={row.segs} curve={row.curve} />
        {node}
        <div className="nx-xp__meta">
          <span className="nx-xp__period">{row.endLabel}</span>
          <span className="nx-xp__hash">{row.hash}</span>
        </div>
        <div className="nx-xp__body">
          <p className="nx-xp__merge">
            Merge branch <span className="nx-xp__branch">&lsquo;{row.branchName}&rsquo;</span> into main
          </p>
        </div>
      </li>
    );
  }

  const isRoot = row.kind === 'root';
  const title = isRoot ? profile.education.degree : e!.role;
  const org = isRoot ? profile.education.institution : e!.organization;
  const sub = isRoot ? null : e!.type;
  const period = (isRoot ? profile.education.years : e!.period).replace(/\s*[—–]\s*/g, ' to ');
  const highlights = e ? e.highlights.filter((h) => norm(h) !== norm(e.summary)) : [];

  return (
    <li ref={ref} className="nx-xp__row" data-kind={row.kind} data-in={reduce || seen} data-open={open} {...handlers}>
      <Lanes segs={row.segs} curve={row.curve} />
      {node}
      <div className="nx-xp__meta">
        <span className="nx-xp__period">{period}</span>
        <span className="nx-xp__hash">
          <span className="nx-sr">commit </span>
          {row.hash}
        </span>
        <span className="nx-xp__branch">{isRoot ? 'initial commit' : row.branchName}</span>
      </div>
      <div className="nx-xp__body">
        <h3 className="nx-xp__role">{title}</h3>
        <p className="nx-xp__org">
          {org}
          {sub ? <span className="nx-xp__type"> · {sub}</span> : null}
        </p>
        {e ? <p className="nx-body nx-xp__sum">{e.summary}</p> : null}

        {row.tags.length ? (
          <ul className="nx-xp__tags" aria-label="Certifications tagged here">
            {row.tags.map((c) => (
              <li key={c.name} className="nx-xp__tag" title={`${c.name} · ${c.issuer} · ${c.date}`}>
                <span className="nx-sr">Certification: {c.name}, {c.issuer}, {c.date}. </span>
                <span aria-hidden="true">
                  <b>tag:</b> {certSlug(c.name)}
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        {e && highlights.length ? (
          <>
            <button
              type="button"
              className="nx-btn nx-xp__toggle"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((v) => !v)}
            >
              <span aria-hidden="true">{open ? '−' : '+'}</span>
              {open ? 'hide diff' : 'show diff'}
              <span className="nx-xp__count">+{highlights.length}</span>
            </button>
            <div id={panelId} className="nx-xp__diff" data-open={open}>
              <div className="nx-xp__diff-in">
                <div className="nx-xp__patch">
                  <p className="nx-xp__hunk" aria-hidden="true">
                    @@ {row.hash} · highlights @@
                  </p>
                  <ul className="nx-xp__lines">
                    {highlights.map((h) => (
                      <li key={h}>
                        <span className="nx-xp__plus" aria-hidden="true">
                          +
                        </span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <ul className="nx-xp__stack" aria-label="Stack">
                    {e.stack.map((s) => (
                      <li key={s} className="nx-chip">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </li>
  );
}
