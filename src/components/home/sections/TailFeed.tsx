'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotionSafe } from '../story/hooks';
import type { ActivityEvent } from '@/lib/activity-types';
import { clock, relTime } from './signal-utils';

const ROWS = 8;

/** Owner of the portfolio's own repos, so foreign repos keep their owner prefix in the feed. */
function repoLabel(full: string, home: string | undefined) {
  const [owner, name] = full.split('/');
  return !name ? full : owner === home ? name : full;
}

export function TailFeed({
  events,
  loading,
  home,
}: {
  events: ActivityEvent[] | null;
  loading: boolean;
  home: string | undefined;
}) {
  const reduce = useReducedMotionSafe();
  // API is newest-first; tail -f prints oldest at the top and the newest at the bottom.
  const lines = (events ?? []).slice(0, ROWS).reverse();
  const now = Date.now();

  return (
    <div className="nx-tf" aria-busy={loading}>
      {loading ? (
        <ul className="nx-tf__log nx-bars" aria-hidden="true">
          {Array.from({ length: ROWS }, (_, i) => (
            <li key={i} className="nx-tf__row nx-tf__row--sk">
              <span className="nx-sk-bar" style={{ width: '4ch' }} />
              <span className="nx-sk-bar" style={{ width: `${8 + ((i * 5) % 9)}ch` }} />
              <span className="nx-sk-bar" style={{ width: `${22 + ((i * 11) % 28)}ch`, maxWidth: '100%' }} />
            </li>
          ))}
        </ul>
      ) : lines.length ? (
        <ol className="nx-tf__log nx-bars" aria-label="Latest public GitHub events, oldest first">
          <AnimatePresence initial>
            {lines.map((ev, i) => (
              <motion.li
                key={ev.id}
                className="nx-tf__row"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2, delay: reduce ? 0 : 0.15 + i * 0.12, ease: (t: number) => (t < 1 ? 0 : 1) }}
              >
                <time className="nx-tf__time" dateTime={ev.createdAt}>
                  {clock(ev.createdAt)}
                </time>
                <span className="nx-tf__repo" title={ev.repo}>
                  {repoLabel(ev.repo, home)}
                </span>
                {ev.url ? (
                  <a className="nx-tf__sum" href={ev.url} target="_blank" rel="noopener noreferrer">
                    {ev.summary}
                  </a>
                ) : (
                  <span className="nx-tf__sum">{ev.summary}</span>
                )}
                <span className="nx-tf__rel">{relTime(ev.createdAt, now)}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      ) : (
        <p className="nx-tf__empty">No public events to show right now.</p>
      )}
      <p className="nx-tf__cursor" aria-hidden="true">
        <span>$</span> <i className="nx-live" />
      </p>
    </div>
  );
}
