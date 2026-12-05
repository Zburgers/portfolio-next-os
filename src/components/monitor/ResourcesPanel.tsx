'use client';

import { useEffect, useRef, useState } from 'react';
import type { ActivityResponse } from '@/lib/activity-types';
import { formatBytes, formatUptime } from './utils';

function ActivityChart({ daily }: { daily: ActivityResponse['daily'] }) {
  const W = 640, H = 150, P = 6;
  const max = Math.max(1, ...daily.map((d) => d.count));
  const x = (i: number) => P + (i / Math.max(1, daily.length - 1)) * (W - P * 2);
  const y = (c: number) => H - P - (c / max) * (H - P * 2 - 8);
  const pts = daily.map((d, i) => [x(i), y(d.count)] as const);
  const line = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`).join(' ');
  const area = `${line} L${x(daily.length - 1).toFixed(1)},${H - P} L${x(0).toFixed(1)},${H - P} Z`;
  const peak = daily.reduce((m, d, i) => (d.count > daily[m].count ? i : m), 0);
  return (
    <svg className="mon-chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img"
      aria-label={`Public GitHub activity per day over the last 30 days, peak ${max} on ${daily[peak]?.date}`}>
      <defs>
        <linearGradient id="mon-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--mon-signal)" stopOpacity="0.35" />
          <stop offset="1" stopColor="var(--mon-signal)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} className="mon-grid" />)}
      <path d={area} fill="url(#mon-fill)" className="mon-area" />
      <path d={line} className="mon-line" pathLength={1} fill="none" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function sum(daily: ActivityResponse['daily'], days: number) {
  return daily.slice(-days).reduce((a, d) => a + d.count, 0);
}

type Heap = { used: number; limit: number };
type Nav = Navigator & { deviceMemory?: number; connection?: { effectiveType?: string } };

function BrowserPanel() {
  const [fps, setFps] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [info, setInfo] = useState<{ cores: number | null; mem: number | null; net: string | null } | null>(null);
  const [heap, setHeap] = useState<Heap | null>(null);
  const [uptime, setUptime] = useState(0);
  const frames = useRef(0);

  useEffect(() => {
    const nav = navigator as Nav;
    setInfo({ cores: nav.hardwareConcurrency ?? null, mem: nav.deviceMemory ?? null, net: nav.connection?.effectiveType ?? null });
    let raf = 0, last = performance.now();
    const loop = (t: number) => {
      frames.current++;
      if (t - last >= 1000) {
        const v = Math.round((frames.current * 1000) / (t - last));
        frames.current = 0; last = t;
        setFps(v);
        setHistory((h) => [...h.slice(-29), v]);
        const m = (performance as Performance & { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } }).memory;
        setHeap(m ? { used: m.usedJSHeapSize, limit: m.jsHeapSizeLimit } : null);
        setUptime(t / 1000);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const peak = Math.max(60, ...history);
  return (
    <section className="mon-card" aria-label="This browser">
      <header className="mon-card-head"><h3>This browser</h3><span className="mon-tag">measured locally</span></header>
      <div className="mon-fps">
        <div>
          <div className="mon-big" aria-live="off">{fps ?? '--'}<small> fps</small></div>
          <div className="mon-dim">requestAnimationFrame</div>
        </div>
        <svg viewBox="0 0 120 36" preserveAspectRatio="none" className="mon-spark" aria-hidden>
          <polyline fill="none" vectorEffect="non-scaling-stroke" points={history.map((v, i) => `${(i / 29) * 120},${34 - (v / peak) * 32}`).join(' ')} />
        </svg>
      </div>
      <dl className="mon-kv">
        <div><dt>CPU threads</dt><dd>{info?.cores ?? 'n/a'}</dd></div>
        <div><dt>Device memory</dt><dd>{info?.mem ? `>= ${info.mem} GB` : 'n/a'}</dd></div>
        <div><dt>Connection</dt><dd>{info?.net ?? 'n/a'}</dd></div>
        <div><dt>JS heap</dt><dd>{heap ? `${formatBytes(heap.used)} / ${formatBytes(heap.limit)}` : 'n/a'}</dd></div>
        <div><dt>Session uptime</dt><dd>{formatUptime(uptime)}</dd></div>
      </dl>
    </section>
  );
}

export default function ResourcesPanel({ data }: { data: ActivityResponse | null }) {
  const daily = data?.daily ?? [];
  const l1 = sum(daily, 1), l7 = sum(daily, 7) / 7, l30 = sum(daily, 30) / 30;
  const total = sum(daily, 30);
  return (
    <div className="mon-resources">
      <section className="mon-card mon-card-wide" aria-label="GitHub activity, last 30 days">
        <header className="mon-card-head">
          <h3>Public GitHub activity, 30 days</h3>
          <span className="mon-tag">{data && !data.stale ? 'live from GitHub' : 'offline snapshot'}</span>
        </header>
        {daily.length ? <ActivityChart daily={daily} /> : <div className="mon-empty">Waiting for GitHub...</div>}
        <div className="mon-axis"><span>{daily[0]?.date}</span><span>{total} events / commits</span><span>{daily.at(-1)?.date}</span></div>
        <div className="mon-load" title="Average public events per day over the last 1, 7 and 30 days">
          <span className="mon-dim">Load average</span>
          <strong>{l1.toFixed(2)}</strong><strong>{l7.toFixed(2)}</strong><strong>{l30.toFixed(2)}</strong>
          <span className="mon-dim">1d / 7d / 30d</span>
        </div>
        <div className="mon-bars" role="img" aria-label="Commits per day">
          {daily.map((d, i) => (
            <span key={d.date} title={`${d.date}: ${d.count}`} style={{ ['--h' as string]: `${Math.max(d.count ? 8 : 2, (d.count / Math.max(1, ...daily.map((x) => x.count))) * 100)}%`, ['--i' as string]: i }} data-zero={d.count === 0} />
          ))}
        </div>
      </section>
      <BrowserPanel />
    </div>
  );
}
