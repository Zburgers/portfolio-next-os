/**
 * Contract for GET /api/github/activity — live, public-only GitHub signal.
 * Producer: src/app/api/github/activity/route.ts. Consumers: System Monitor, /work, terminal.
 * Everything here must come from unauthenticated-equivalent public data; never include private repos.
 */
export interface ActivityRepo {
  name: string;          // "vibevoice"
  fullName: string;      // "Zburgers/vibevoice"
  description: string | null;
  language: string | null;
  stars: number;
  pushedAt: string;      // ISO timestamp
  url: string;
}

export interface ActivityEvent {
  id: string;
  type: 'push' | 'pr' | 'release' | 'create' | 'star' | 'other';
  repo: string;          // "owner/name"
  summary: string;       // one human-readable line, e.g. "pushed 3 commits to main"
  createdAt: string;     // ISO timestamp
  url?: string;
}

export interface ActivityResponse {
  fetchedAt: string;
  /** Most recently pushed public, non-fork repos owned by the portfolio owner. */
  repos: ActivityRepo[];
  /** Recent public events (pushes, PRs, releases), newest first. */
  events: ActivityEvent[];
  /** Public commit-ish activity counts per day for the last 30 days, oldest first. */
  daily: { date: string; count: number }[];
  /** True when GitHub was unreachable or rate-limited and this is the static fallback. */
  stale: boolean;
}
