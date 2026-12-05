import { projects } from '@/lib/projects';
import { extractRepoFromUrl } from '@/lib/github-url';

const DAY = 86_400_000;

export const allowedRepos = new Set(
  projects.flatMap((p) => {
    const r = p.githubUrl ? extractRepoFromUrl(p.githubUrl) : null;
    return r ? [r.toLowerCase()] : [];
  }),
);
export const isPortfolioRepo = (fullName: string) => allowedRepos.has(fullName.toLowerCase());

/** Stable pseudo-PID from the repo name (FNV-1a), shaped like a Linux PID. */
export function pidFor(name: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < name.length; i++) {
    h ^= name.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return 1000 + (h % 48_000);
}

export type RepoState = 'R' | 'S' | 'I';
export const stateLabel: Record<RepoState, string> = { R: 'running', S: 'sleeping', I: 'idle' };

export function stateFor(pushedAt: string, now: number): RepoState {
  const age = now - Date.parse(pushedAt);
  if (age <= 3 * DAY) return 'R';
  if (age <= 30 * DAY) return 'S';
  return 'I';
}

/** Relative recency 0..100: 100 = pushed just now, decays to 0 over 90 days. */
export function cpuFor(pushedAt: string, now: number): number {
  const age = Math.max(0, now - Date.parse(pushedAt));
  return Math.round(Math.max(0, 1 - age / (90 * DAY)) ** 1.5 * 1000) / 10;
}

export function relTime(iso: string, now: number): string {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86_400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86_400 * 60) return `${Math.floor(s / 86_400)}d ago`;
  return `${Math.floor(s / (86_400 * 30))}mo ago`;
}

export function formatBytes(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1048576).toFixed(1)} MB`;
}

export function formatUptime(seconds: number) {
  const h = Math.floor(seconds / 3600), m = Math.floor((seconds % 3600) / 60), s = Math.floor(seconds % 60);
  return h ? `${h}h ${m}m` : m ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
}
