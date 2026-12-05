'use client';

import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ExternalLink, FileCode2 } from 'lucide-react';
import type { ActivityRepo } from '@/lib/activity-types';
import { cpuFor, isPortfolioRepo, pidFor, relTime, stateFor, stateLabel } from './utils';

type SortKey = 'pid' | 'name' | 'language' | 'state' | 'cpu' | 'stars' | 'pushed';
const columns: { key: SortKey; label: string; cls?: string }[] = [
  { key: 'pid', label: 'PID', cls: 'mon-num' },
  { key: 'name', label: 'Name' },
  { key: 'language', label: 'Language' },
  { key: 'state', label: 'State' },
  { key: 'cpu', label: 'CPU%' },
  { key: 'stars', label: 'Stars', cls: 'mon-num' },
  { key: 'pushed', label: 'Last push', cls: 'mon-num' },
];

export default function ProcessesPanel({ repos, stale, now, onBrowse }: {
  repos: ActivityRepo[]; stale: boolean; now: number;
  onBrowse: (repo: ActivityRepo) => void;
}) {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'cpu', dir: -1 });
  const [selected, setSelected] = useState<string | null>(null);

  const rows = useMemo(() => {
    const list = repos.map((repo) => ({
      repo, pid: pidFor(repo.name), state: stateFor(repo.pushedAt, now), cpu: cpuFor(repo.pushedAt, now),
    }));
    const val = (r: (typeof list)[number]): string | number => {
      switch (sort.key) {
        case 'pid': return r.pid;
        case 'name': return r.repo.name.toLowerCase();
        case 'language': return (r.repo.language ?? '').toLowerCase();
        case 'state': return 'RSI'.indexOf(r.state);
        case 'cpu': return r.cpu;
        case 'stars': return r.repo.stars;
        case 'pushed': return Date.parse(r.repo.pushedAt);
      }
    };
    return list.sort((a, b) => {
      const x = val(a), y = val(b);
      return (x < y ? -1 : x > y ? 1 : 0) * sort.dir;
    });
  }, [repos, now, sort]);

  const toggle = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: (s.dir * -1) as 1 | -1 } : { key, dir: key === 'name' || key === 'language' || key === 'pid' ? 1 : -1 }));

  return (
    <div className="mon-table-wrap">
      <table className="mon-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={c.cls} aria-sort={sort.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
                <button type="button" onClick={() => toggle(c.key)}>
                  {c.label}
                  {sort.key === c.key && (sort.dir === 1 ? <ArrowUp size={11} aria-hidden /> : <ArrowDown size={11} aria-hidden />)}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ repo, pid, state, cpu }, i) => {
            const open = selected === repo.fullName;
            const browsable = isPortfolioRepo(repo.fullName);
            return (
              <FragmentRow key={repo.fullName}>
                <tr className={`mon-row${open ? ' is-open' : ''}`} style={{ ['--i' as string]: i }}>
                  <td className="mon-num mon-dim">{pid}</td>
                  <td>
                    <button type="button" className="mon-name" aria-expanded={open} onClick={() => setSelected(open ? null : repo.fullName)}>
                      {repo.name}
                    </button>
                  </td>
                  <td className="mon-dim">{repo.language ?? '-'}</td>
                  <td><span className={`mon-state mon-state-${stale ? 'U' : state}`}>{stale ? '? unknown' : `${state} ${stateLabel[state]}`}</span></td>
                  <td>
                    {stale ? <span className="mon-dim">n/a</span> : (
                      <span className="mon-cpu" title={`${cpu.toFixed(1)}% relative recency`}>
                        <span className="mon-cpu-bar"><span style={{ ['--w' as string]: `${Math.max(cpu, 1.5)}%` }} data-level={cpu > 66 ? 'hi' : cpu > 25 ? 'mid' : 'lo'} /></span>
                        <span className="mon-num">{cpu.toFixed(1)}</span>
                      </span>
                    )}
                  </td>
                  <td className="mon-num">{stale ? '-' : repo.stars}</td>
                  <td className="mon-num mon-dim">{stale ? '-' : relTime(repo.pushedAt, now)}</td>
                </tr>
                {open && (
                  <tr className="mon-detail">
                    <td colSpan={7}>
                      <div className="mon-detail-inner">
                        <span className="mon-desc">{repo.description ?? 'No description.'}</span>
                        <span className="mon-actions">
                          <a href={repo.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={13} aria-hidden /> Open on GitHub</a>
                          {browsable && <button type="button" onClick={() => onBrowse(repo)}><FileCode2 size={13} aria-hidden /> Browse source</button>}
                        </span>
                      </div>
                    </td>
                  </tr>
                )}
              </FragmentRow>
            );
          })}
        </tbody>
      </table>
      <p className="mon-foot">CPU% is relative push recency over 90 days, not real CPU. PIDs are hashed from repo names.</p>
    </div>
  );
}

function FragmentRow({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
