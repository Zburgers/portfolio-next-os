import { projects } from '@/lib/projects';
import { extractRepoFromUrl } from '@/lib/github-url';
import type { ActivityEvent, ActivityRepo, ActivityResponse } from '@/lib/activity-types';

export const ACTIVITY_OWNER = 'Zburgers';
const DAY_MS = 86_400_000;

/** Epoch marks "push time unknown" in the offline snapshot; consumers should check `stale`. */
export const UNKNOWN_PUSH = new Date(0).toISOString();

function emptyDaily(now: Date): { date: string; count: number }[] {
  return Array.from({ length: 30 }, (_, i) => ({
    date: new Date(now.getTime() - (29 - i) * DAY_MS).toISOString().slice(0, 10),
    count: 0,
  }));
}

/** Static snapshot built from projects.ts. Contains no invented activity: counts are zero, events empty. */
export function buildFallbackActivity(now = new Date()): ActivityResponse {
  const repos: ActivityRepo[] = projects.flatMap((project) => {
    const fullName = project.githubUrl ? extractRepoFromUrl(project.githubUrl) : null;
    if (!fullName) return [];
    return [{
      name: fullName.split('/')[1],
      fullName,
      description: project.description,
      language: project.techStack[0] ?? null,
      stars: 0,
      pushedAt: UNKNOWN_PUSH,
      url: `https://github.com/${fullName}`,
    }];
  });
  return { fetchedAt: now.toISOString(), repos, events: [], daily: emptyDaily(now), stale: true };
}

interface RawRepo {
  name: string; full_name: string; description: string | null; language: string | null;
  stargazers_count: number; pushed_at: string | null; html_url: string; private: boolean; fork: boolean;
}
interface RawEvent {
  id: string; type: string; public: boolean; created_at: string;
  repo: { name: string };
  payload: {
    ref?: string; ref_type?: string; size?: number; distinct_size?: number; action?: string;
    commits?: unknown[];
    pull_request?: { number: number; title?: string; merged?: boolean; html_url?: string };
    release?: { tag_name?: string; html_url?: string };
  };
}

export function mapRepos(raw: RawRepo[]): ActivityRepo[] {
  return raw
    .filter((r) => !r.private && !r.fork && r.pushed_at)
    .slice(0, 12)
    .map((r) => ({
      name: r.name,
      fullName: r.full_name,
      description: r.description,
      language: r.language,
      stars: r.stargazers_count,
      pushedAt: r.pushed_at as string,
      url: r.html_url,
    }));
}

const branchOf = (ref?: string) => (ref ?? '').replace(/^refs\/heads\//, '');
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

function commitCount(e: RawEvent): number {
  return e.payload.size ?? e.payload.commits?.length ?? e.payload.distinct_size ?? 1;
}

export function mapEvent(e: RawEvent): ActivityEvent | null {
  if (e.public === false) return null;
  const repo = e.repo.name;
  const base = { id: e.id, repo, createdAt: e.created_at };
  const repoUrl = `https://github.com/${repo}`;
  switch (e.type) {
    case 'PushEvent': {
      const n = commitCount(e);
      const branch = branchOf(e.payload.ref);
      return { ...base, type: 'push', summary: `pushed ${plural(n, 'commit')}${branch ? ` to ${branch}` : ''}`, url: `${repoUrl}/commits/${encodeURIComponent(branch || 'HEAD')}` };
    }
    case 'PullRequestEvent': {
      const pr = e.payload.pull_request;
      if (!pr) return null;
      const verb = pr.merged ? 'merged' : e.payload.action === 'closed' ? 'closed' : e.payload.action === 'opened' ? 'opened' : (e.payload.action ?? 'updated');
      return { ...base, type: 'pr', summary: `${verb} PR #${pr.number}${pr.title ? `: ${pr.title.slice(0, 80)}` : ''}`, url: pr.html_url ?? `${repoUrl}/pull/${pr.number}` };
    }
    case 'ReleaseEvent':
      return { ...base, type: 'release', summary: `${e.payload.action ?? 'published'} release ${e.payload.release?.tag_name ?? ''}`.trim(), url: e.payload.release?.html_url ?? `${repoUrl}/releases` };
    case 'CreateEvent': {
      const kind = e.payload.ref_type ?? 'repository';
      return { ...base, type: 'create', summary: kind === 'repository' ? 'created repository' : `created ${kind} ${e.payload.ref ?? ''}`.trim(), url: repoUrl };
    }
    case 'WatchEvent':
      return { ...base, type: 'star', summary: 'starred a repository', url: repoUrl };
    default:
      return null;
  }
}

export function buildDaily(raw: RawEvent[], now: Date): { date: string; count: number }[] {
  const daily = emptyDaily(now);
  const index = new Map(daily.map((d, i) => [d.date, i]));
  for (const e of raw) {
    if (e.public === false || !['PushEvent', 'PullRequestEvent', 'ReleaseEvent', 'CreateEvent', 'WatchEvent'].includes(e.type)) continue;
    const i = index.get(e.created_at.slice(0, 10));
    if (i === undefined) continue;
    daily[i].count += e.type === 'PushEvent' ? commitCount(e) : 1;
  }
  return daily;
}

export function buildActivity(rawRepos: RawRepo[], rawEvents: RawEvent[], now = new Date()): ActivityResponse {
  const events = rawEvents.map(mapEvent).filter((e): e is ActivityEvent => e !== null)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return { fetchedAt: now.toISOString(), repos: mapRepos(rawRepos), events, daily: buildDaily(rawEvents, now), stale: false };
}

export type { RawRepo, RawEvent };
