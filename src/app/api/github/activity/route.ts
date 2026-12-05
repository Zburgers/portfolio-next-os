import { NextRequest, NextResponse } from 'next/server';
import { portfolioGitHubOwner } from '@/lib/github';
import { isGitHubRateLimited } from '@/lib/api-rate-limit';
import { ACTIVITY_OWNER, buildActivity, buildFallbackActivity, type RawEvent, type RawRepo } from '@/lib/activity';

const CACHE = 'public, s-maxage=900, stale-while-revalidate=1800';

async function gh<T>(path: string): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'Portfolio-OS',
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const response = await fetch(`https://api.github.com${path}`, { headers, next: { revalidate: 900 } });
  if (!response.ok) throw new Error(`GitHub ${response.status}`);
  return response.json() as Promise<T>;
}

export async function GET(request: NextRequest) {
  if (isGitHubRateLimited(request)) {
    return NextResponse.json({ error: 'Too many requests. Try again shortly.' }, { status: 429, headers: { 'Retry-After': '60' } });
  }
  const owner = portfolioGitHubOwner || ACTIVITY_OWNER;
  try {
    const [repos, events] = await Promise.all([
      gh<RawRepo[]>(`/users/${owner}/repos?sort=pushed&per_page=30&type=owner`),
      gh<RawEvent[]>(`/users/${owner}/events/public?per_page=100`),
    ]);
    if (!Array.isArray(repos) || !Array.isArray(events)) throw new Error('Unexpected GitHub response');
    return NextResponse.json(buildActivity(repos, events), { headers: { 'Cache-Control': CACHE } });
  } catch {
    return NextResponse.json(buildFallbackActivity(), { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } });
  }
}
