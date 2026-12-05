'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, GitCommitHorizontal, GitPullRequest, Plus, Star, Tag } from 'lucide-react';
import { profile } from '@/lib/profile';
import type { Project } from '@/lib/projects';
import { useActivity } from '@/hooks/useActivity';
import type { ActivityEvent } from '@/lib/activity-types';

/* ---------- motion primitives ---------- */

export function Reveal({ children, delay = 0, className, as = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'li' | 'article' }) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -6% 0px' }}
      transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  );
}

export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -5% 0px' });
  const reduce = useReducedMotion();
  const match = /^([\d,]+)(.*)$/.exec(value);
  const target = match ? Number(match[1].replace(/,/g, '')) : 0;
  const suffix = match?.[2] ?? '';
  const hasComma = !!match?.[1].includes(',');
  const [n, setN] = useState<number | null>(null);

  useEffect(() => {
    if (!match || !inView || reduce) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1100);
      setN(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, target]);

  if (!match) return <span ref={ref}>{value}</span>;
  const shown = n === null ? target : n;
  return <span ref={ref}>{hasComma ? shown.toLocaleString('en-US') : shown}{suffix}</span>;
}

/* ---------- content blocks ---------- */

export function StatsRow() {
  return (
    <dl className="wk-stats">
      {profile.stats.map((s, i) => (
        <Reveal key={s.label} delay={i * 0.05} className="wk-stat">
          <dd><CountUp value={s.value} /></dd>
          <dt>{s.label}</dt>
        </Reveal>
      ))}
    </dl>
  );
}

export function relTime(iso: string): string {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto', style: 'narrow' });
  const abs = Math.abs(diff);
  if (abs < 90) return 'just now';
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
  if (abs < 86400 * 45) return rtf.format(Math.round(diff / 86400), 'day');
  return rtf.format(Math.round(diff / (86400 * 30)), 'month');
}

const eventIcon: Record<ActivityEvent['type'], typeof Tag> = {
  push: GitCommitHorizontal,
  pr: GitPullRequest,
  release: Tag,
  create: Plus,
  star: Star,
  other: GitCommitHorizontal,
};

export function Sparkline({ daily }: { daily: { date: string; count: number }[] }) {
  const max = Math.max(1, ...daily.map((d) => d.count));
  const total = daily.reduce((s, d) => s + d.count, 0);
  const w = 300;
  const h = 64;
  const gap = 3;
  const bw = (w - gap * (daily.length - 1)) / Math.max(1, daily.length);
  return (
    <div className="wk-spark">
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${total} public contributions in the last ${daily.length} days`} preserveAspectRatio="none">
        {daily.map((d, i) => {
          const bh = d.count === 0 ? 2 : Math.max(4, (d.count / max) * (h - 4));
          return (
            <rect
              key={d.date}
              className={`wk-spark-bar${i === daily.length - 1 ? ' is-today' : ''}${d.count === 0 ? ' is-zero' : ''}`}
              x={i * (bw + gap)}
              y={h - bh}
              width={bw}
              height={bh}
              rx={1}
              style={{ animationDelay: `${i * 14}ms` }}
            >
              <title>{`${d.date}: ${d.count}`}</title>
            </rect>
          );
        })}
      </svg>
      <p className="wk-spark-cap"><strong>{total.toLocaleString('en-US')}</strong> public contributions / last {daily.length} days</p>
    </div>
  );
}

export function ShippingNow({ limit = 5 }: { limit?: number }) {
  const { data, loading } = useActivity();
  if (!loading && !data) return null;
  const pool = data ? data.events.filter((e) => e.type === 'push' || e.type === 'release' || e.type === 'pr') : [];
  const events = (pool.length ? pool : data?.events ?? []).slice(0, limit);
  if (!loading && !events.length && !data?.daily.length) return null;

  return (
    <div className="wk-ship" aria-busy={loading}>
      <div className="wk-ship-head">
        <span className="wk-live"><i aria-hidden="true" />Shipping now</span>
        <span className="wk-ship-sub">{data?.stale ? 'cached snapshot' : 'live from public GitHub'}</span>
      </div>
      <div className="wk-ship-body">
        <ul className="wk-ship-list">
          {loading
            ? Array.from({ length: limit }).map((_, i) => (
                <li key={i} className="wk-skel-row" aria-hidden="true"><span /><span /><span /></li>
              ))
            : events.map((e) => {
                const Icon = eventIcon[e.type] ?? GitCommitHorizontal;
                const inner = (
                  <>
                    <Icon size={15} aria-hidden="true" />
                    <span className="wk-ev-repo">{e.repo.split('/').pop()}</span>
                    <span className="wk-ev-sum">{e.summary}</span>
                    <time dateTime={e.createdAt}>{relTime(e.createdAt)}</time>
                  </>
                );
                return (
                  <li key={e.id}>
                    {e.url ? <a href={e.url} target="_blank" rel="noreferrer">{inner}</a> : <div>{inner}</div>}
                  </li>
                );
              })}
        </ul>
        {loading ? <div className="wk-skel-spark" aria-hidden="true" /> : data && data.daily.length > 0 && <Sparkline daily={data.daily} />}
      </div>
    </div>
  );
}

const statusLabel: Record<NonNullable<Project['status']>, string> = {
  active: 'Active',
  shipped: 'Shipped',
  research: 'Research',
  experimental: 'Experimental',
};

export function StatusChip({ status }: { status?: Project['status'] }) {
  if (!status) return null;
  return <span className={`wk-chip wk-chip-${status}`}>{statusLabel[status]}</span>;
}

export function UpstreamList() {
  return (
    <ol className="wk-upstream">
      {profile.upstream.map((pr, i) => (
        <Reveal as="li" key={pr.number} delay={Math.min(i, 5) * 0.03}>
          <a href={pr.url} target="_blank" rel="noreferrer">
            <time dateTime={pr.merged}>{new Date(pr.merged + 'T00:00:00Z').toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}</time>
            <span className="wk-up-repo">{pr.repo}<em>#{pr.number}</em></span>
            <span className="wk-up-title">{pr.title}</span>
            <span className="wk-up-merged">Merged <ArrowUpRight size={14} aria-hidden="true" /></span>
          </a>
        </Reveal>
      ))}
    </ol>
  );
}

export function CertGrid() {
  return (
    <ul className="wk-certs">
      {profile.certifications.map((c, i) => (
        <Reveal as="li" key={c.name} delay={Math.min(i, 5) * 0.04}>
          <span className="wk-cert-date">{c.date}</span>
          <strong>{c.name}</strong>
          <span>{c.issuer}</span>
        </Reveal>
      ))}
    </ul>
  );
}

/* ---------- project media ---------- */

function monogram(name: string) {
  const words = name.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words.map((w) => w[0]).join('') : name.slice(0, 2)).slice(0, 3);
}

export function ProjectMedia({ project, rich = false }: { project: Project; rich?: boolean }) {
  if (project.image) {
    return (
      <div className="wk-media wk-media-img">
        <Image src={project.image} alt={project.imageAlt ?? `${project.name} project preview`} width={1200} height={675} sizes="(max-width: 760px) 100vw, 560px" loading="lazy" unoptimized={project.image.endsWith('.gif')} />
        <span className="wk-media-tag">{project.imageSource ?? 'PROJECT PREVIEW'}</span>
      </div>
    );
  }
  const rows: [string, string][] = [
    ['category', project.category.split('·').pop()!.trim()],
    ['stack', project.techStack.slice(0, rich ? 4 : 3).join(' / ')],
  ];
  if (project.status) rows.push(['status', statusLabel[project.status]]);
  if (project.year) rows.push(['year', project.year]);
  rows.push(['source', project.githubUrl ? 'public repository' : 'self-hosted, private']);
  return (
    <div className={`wk-media wk-media-type${rich ? ' is-rich' : ''}`} aria-hidden="true">
      <span className="wk-mono-glyph">{monogram(project.name)}</span>
      <dl>
        {rows.slice(0, rich ? 5 : 3).map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
      </dl>
    </div>
  );
}

export function ProjectLinks({ project }: { project: Project }) {
  return (
    <div className="wk-links">
      {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer">Source <ArrowUpRight size={14} aria-hidden="true" /></a>}
      {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">Live site <ArrowUpRight size={14} aria-hidden="true" /></a>}
      {!project.githubUrl && <span className="wk-private">Self-hosted · no public repo</span>}
    </div>
  );
}
