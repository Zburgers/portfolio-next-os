import { profile } from '@/lib/profile';

/**
 * Pure model for the Experience commit graph. Everything is derived from profile.ts:
 * periods are parsed to month keys, overlapping roles are packed onto parallel lanes
 * (greedy interval colouring), and each row is described by the lane segments it must draw.
 */

type Exp = (typeof profile.experience)[number];
type Cert = (typeof profile.certifications)[number];

const MONTHS: Record<string, number> = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };

function monthKey(part: string | undefined): number | null {
  if (!part) return null;
  const m = part.trim().match(/^(?:([A-Za-z]{3})[a-z]*\.?\s+)?(\d{4})$/);
  if (!m) return null;
  return Number(m[2]) * 12 + (m[1] ? (MONTHS[m[1].toLowerCase()] ?? 0) : 0);
}

/** "Oct 2026 — Present" -> { start, end: null }. "Jan 2026 — May 2026" -> both keys. */
export function parsePeriod(period: string): { start: number; end: number | null; endLabel: string | null } {
  const [a, b] = period.split(/\s*[—–]\s*|\s+-\s+/);
  const start = monthKey(a) ?? 0;
  const open = !b || /present/i.test(b);
  return { start, end: open ? null : (monthKey(b) ?? null), endLabel: open ? null : b.trim() };
}

/** Deterministic 7-char pseudo commit hash (FNV-1a). */
export function shortHash(seed: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7);
}

function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function branchName(e: Exp): string {
  const org = e.organization === 'GitHub' ? 'open-source' : slug(e.organization).split('-').slice(0, 2).join('-');
  const role = slug(e.role).split('-').pop();
  return `${org}/${role}`;
}

/** "PyTorch and Deep Learning for Decision Makers (LFS116)" -> "pytorch-deep-learning-decision-makers" */
export function certSlug(name: string): string {
  const base = name.split(':')[0].replace(/\(.*?\)/g, '');
  return slug(base.replace(/\b(and|for|the)\b/gi, ' '));
}

export type SegKind = 'none' | 'full' | 'upper' | 'lower';
export interface LaneSeg {
  seg: SegKind;
  /** Index into profile.experience, or null for the main lane. */
  branch: number | null;
}

export interface GraphRow {
  id: string;
  kind: 'commit' | 'merge' | 'root';
  /** Lane carrying the node (0 = main). */
  lane: number;
  /** profile.experience index used for hover highlighting. */
  branch: number | null;
  segs: LaneSeg[];
  curve: { dir: 'fork' | 'merge'; lane: number } | null;
  hash: string;
  branchName: string | null;
  exp?: Exp;
  endLabel?: string | null;
  tags: Cert[];
}

export interface GraphModel {
  rows: GraphRow[];
  /** Lanes that are still open at the top of the log (main plus every present-tense role). */
  tips: { lane: number; branch: number | null }[];
  laneCount: number;
}

export function buildGraph(): GraphModel {
  const exps = profile.experience.map((e, i) => ({ e, i, lane: 0, ...parsePeriod(e.period) }));

  // Greedy lane packing: oldest first, lowest free lane (lane 0 is main).
  const laneEnd: number[] = [];
  for (const x of [...exps].sort((a, b) => a.start - b.start)) {
    let l = 1;
    while (laneEnd[l] !== undefined && laneEnd[l] >= x.start) l++;
    x.lane = l;
    laneEnd[l] = x.end === null ? Infinity : x.end;
  }
  const laneCount = Math.max(...exps.map((x) => x.lane)) + 1;

  const edu = profile.education;
  const eduStart = monthKey(edu.years.split(/[—–]/)[0]) ?? 0;

  type Ev = { key: number; kind: 'commit' | 'merge' | 'root'; x?: (typeof exps)[number] };
  const events: Ev[] = [{ key: eduStart, kind: 'root' }];
  for (const x of exps) {
    events.push({ key: x.start, kind: 'commit', x });
    if (x.end !== null) events.push({ key: x.end + 0.5, kind: 'merge', x });
  }
  events.sort((a, b) => b.key - a.key);

  // Certifications become tags on the latest commit that started on or before them.
  const tagsFor = new Map<string, Cert[]>();
  for (const c of profile.certifications) {
    const ck = monthKey(c.date) ?? 0;
    const home = exps.filter((x) => x.start <= ck).sort((a, b) => b.start - a.start)[0];
    const id = home ? `c-${home.i}` : 'root';
    tagsFor.set(id, [...(tagsFor.get(id) ?? []), c]);
  }

  const rows: GraphRow[] = events.map((ev) => {
    const segs: LaneSeg[] = [];
    for (let l = 0; l < laneCount; l++) {
      if (l === 0) {
        segs.push({ seg: ev.kind === 'root' ? 'upper' : 'full', branch: null });
        continue;
      }
      if (ev.x && ev.x.lane === l) {
        segs.push({ seg: ev.kind === 'commit' ? 'upper' : 'lower', branch: ev.x.i });
        continue;
      }
      const through = exps.find((x) => x.lane === l && x.start < ev.key && ev.key < (x.end === null ? Infinity : x.end + 0.5));
      segs.push(through ? { seg: 'full', branch: through.i } : { seg: 'none', branch: null });
    }

    if (ev.kind === 'root') {
      return { id: 'root', kind: 'root', lane: 0, branch: null, segs, curve: null, hash: shortHash(edu.institution), branchName: 'root-commit', tags: tagsFor.get('root') ?? [] };
    }
    const x = ev.x!;
    return {
      id: ev.kind === 'commit' ? `c-${x.i}` : `m-${x.i}`,
      kind: ev.kind,
      lane: ev.kind === 'commit' ? x.lane : 0,
      branch: x.i,
      segs,
      curve: { dir: ev.kind === 'commit' ? 'fork' : 'merge', lane: x.lane },
      hash: shortHash(ev.kind === 'commit' ? `${x.e.organization}/${x.e.role}` : `merge:${x.e.organization}/${x.e.role}`),
      branchName: branchName(x.e),
      exp: x.e,
      endLabel: x.endLabel,
      tags: ev.kind === 'commit' ? (tagsFor.get(`c-${x.i}`) ?? []) : [],
    };
  });

  const tips = [{ lane: 0, branch: null as number | null }, ...exps.filter((x) => x.end === null).map((x) => ({ lane: x.lane, branch: x.i as number | null }))];
  return { rows, tips, laneCount };
}
