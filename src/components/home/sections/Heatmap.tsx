'use client';

import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { RAMP, dayLabel, dayShort, level } from './signal-utils';

type Day = { date: string; count: number };

const SKELETON = Array.from({ length: 30 }, (_, i) => i);

/** 30-day ASCII heatmap. One tab stop; arrow keys move between days; hover/focus shows a tooltip. */
export function Heatmap({ daily, loading, stale }: { daily: Day[] | null; loading: boolean; stale: boolean }) {
  const [focusIdx, setFocusIdx] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  if (!daily || !daily.length) {
    return (
      <div className="nx-hm" aria-busy={loading}>
        <ul className="nx-hm__grid" aria-hidden="true">
          {SKELETON.map((i) => (
            <li key={i} className="nx-hm__item">
              <span className="nx-hm__cell nx-hm__cell--sk" style={{ '--i': i } as CSSProperties} />
            </li>
          ))}
        </ul>
        <div className="nx-hm__axis" aria-hidden="true">
          <span>&nbsp;</span>
        </div>
        <p className="nx-hm__sum">{loading ? 'Loading the last 30 days…' : 'Activity is unavailable right now.'}</p>
      </div>
    );
  }

  const max = Math.max(...daily.map((d) => d.count));
  const total = daily.reduce((n, d) => n + d.count, 0);
  const peak = daily.reduce((a, b) => (b.count > a.count ? b : a), daily[0]);
  const active = daily.filter((d) => d.count > 0).length;

  const move = (to: number) => {
    const i = Math.max(0, Math.min(daily.length - 1, to));
    setFocusIdx(i);
    refs.current[i]?.focus();
  };
  const columns = () => {
    const first = refs.current[0];
    if (!first) return 1;
    return refs.current.filter((el) => el && el.offsetTop === first.offsetTop).length || 1;
  };
  const onKey = (e: KeyboardEvent) => {
    const k = e.key;
    const map: Record<string, number> = {
      ArrowRight: focusIdx + 1,
      ArrowLeft: focusIdx - 1,
      ArrowDown: focusIdx + columns(),
      ArrowUp: focusIdx - columns(),
      Home: 0,
      End: daily.length - 1,
    };
    if (k in map) {
      e.preventDefault();
      move(map[k]);
    }
  };

  return (
    <div className="nx-hm">
      <p className="nx-sr">
        Last {daily.length} days of public GitHub activity: {total} contributions across {active} active days, peaking at {peak.count} on{' '}
        {dayLabel(peak.date)}. Use the arrow keys to read each day.
      </p>
      <ul className="nx-hm__grid" role="group" aria-label="Daily contribution heatmap" onKeyDown={onKey}>
        {daily.map((d, i) => {
          const l = level(d.count, max);
          return (
            <li key={d.date} className="nx-hm__item">
              <button
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                className="nx-hm__cell"
                data-l={l}
                data-peak={d.count > 0 && d.date === peak.date ? 'true' : undefined}
                tabIndex={i === focusIdx ? 0 : -1}
                aria-label={`${dayLabel(d.date)}: ${d.count} ${d.count === 1 ? 'contribution' : 'contributions'}`}
                onFocus={() => setFocusIdx(i)}
              >
                <span className="nx-hm__tip" aria-hidden="true">
                  <b>{dayLabel(d.date)}</b>
                  <span>
                    {d.count} {d.count === 1 ? 'contribution' : 'contributions'}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="nx-hm__axis" aria-hidden="true">
        <span>{dayShort(daily[0].date)}</span>
        <span className="nx-hm__legend">
          less
          {RAMP.map((g, i) => (
            <i key={g} data-l={i} />
          ))}
          more
        </span>
        <span>{dayShort(daily[daily.length - 1].date)}</span>
      </div>
      <p className="nx-hm__sum">
        <b>{total.toLocaleString('en-US')}</b> contributions in {daily.length} days · peak <b>{peak.count}</b> on <span style={{ whiteSpace: 'nowrap' }}>{dayShort(peak.date)}</span>
        {stale ? ' · cached snapshot' : ''}
      </p>
    </div>
  );
}
