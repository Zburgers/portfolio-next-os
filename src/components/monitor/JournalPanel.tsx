'use client';

import type { ActivityEvent } from '@/lib/activity-types';

const unitOf: Record<ActivityEvent['type'], string> = {
  push: 'git-push', pr: 'gh-pr', release: 'gh-release', create: 'git-create', star: 'gh-star', other: 'gh-event',
};

function stamp(iso: string) {
  const d = new Date(iso);
  const mon = d.toLocaleString('en-US', { month: 'short' });
  const p = (n: number) => String(n).padStart(2, '0');
  return `${mon} ${String(d.getDate()).padStart(2, ' ')} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

export default function JournalPanel({ events }: { events: ActivityEvent[] }) {
  if (!events.length) return <div className="mon-empty">-- No entries. GitHub events are unavailable right now. --</div>;
  return (
    <ol className="mon-journal" aria-label="Recent public GitHub events">
      {events.slice(0, 60).map((e, i) => {
        const repo = e.repo.split('/')[1] ?? e.repo;
        const body = (
          <>
            <time dateTime={e.createdAt} className="mon-ts">{stamp(e.createdAt)}</time>{' '}
            <span className="mon-host">portfolio</span>{' '}
            <span className={`mon-unit mon-unit-${e.type}`}>{unitOf[e.type]}@{repo}.service</span>
            <span className="mon-dim">: </span>
            <span className="mon-msg">{e.summary}</span>
          </>
        );
        return (
          <li key={e.id} style={{ ['--i' as string]: Math.min(i, 24) }}>
            {e.url ? <a href={e.url} target="_blank" rel="noopener noreferrer">{body}</a> : body}
          </li>
        );
      })}
      <li className="mon-tail" aria-hidden>-- end of public journal --</li>
    </ol>
  );
}
