const WINDOW_MS = 60_000;
const REQUEST_LIMIT = 120;
// ponytail: process-local limit; move to shared storage if the API gains multiple instances.
const buckets = new Map<string, { start: number; count: number }>();

export function isGitHubRateLimited(request: Request): boolean {
  const caller = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const now = Date.now();
  if (buckets.size >= 2048 && !buckets.has(caller)) {
    for (const [key, entry] of buckets) if (now - entry.start >= WINDOW_MS) buckets.delete(key);
    while (buckets.size >= 2048) {
      const oldest = buckets.keys().next().value;
      if (oldest === undefined) break;
      buckets.delete(oldest);
    }
  }
  const bucket = buckets.get(caller);

  if (!bucket || now - bucket.start >= WINDOW_MS) {
    buckets.set(caller, { start: now, count: 1 });
    return false;
  }
  if (bucket.count >= REQUEST_LIMIT) return true;
  bucket.count += 1;

  return false;
}
