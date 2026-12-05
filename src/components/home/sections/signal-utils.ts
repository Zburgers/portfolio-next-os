/** Relative time ("3h ago"). Client-only: callers render it after data has loaded. */
export function relTime(iso: string, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 60) return `${d}d ago`;
  return `${Math.floor(d / 30)}mo ago`;
}

export function clock(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
}

const dayFmt = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
const shortFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** "YYYY-MM-DD" (a UTC calendar day) -> "Thu, Nov 12". */
export function dayLabel(date: string): string {
  return dayFmt.format(new Date(`${date}T00:00:00Z`));
}
export function dayShort(date: string): string {
  return shortFmt.format(new Date(`${date}T00:00:00Z`));
}

/** Glyph ramp, empty to full. */
export const RAMP = ['·', '░', '▒', '▓', '█'] as const;

export function level(count: number, max: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0 || max <= 0) return 0;
  return (1 + Math.min(3, Math.floor((count / max) * 4 - 0.0001))) as 1 | 2 | 3 | 4;
}
