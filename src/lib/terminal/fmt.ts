import type { LineSpec, Row, Segment, Tone } from './types';

export const s = (text: string, tone?: Tone, extra?: Partial<Segment>): Segment => ({ text, tone, ...extra });
export const bold = (text: string, tone?: Tone): Segment => ({ text, tone, bold: true });
export const dim = (text: string): Segment => ({ text, tone: 'dim' });
export const link = (text: string, href: string, tone: Tone = 'cyan'): Segment => ({ text, href, tone });
export const cmd = (text: string, command: string = text, tone: Tone = 'accent'): Segment => ({ text, command, tone, bold: true });

export const plain = (row: Row): string => row.map((segment) => segment.text).join('');

/** Normalises strings and segments into a row. */
export const row = (...parts: (Segment | string)[]): Row =>
  parts.map((part) => (typeof part === 'string' ? { text: part } : part));

export const blankRow: Row = [{ text: '' }];

export function rows(list: Row[], options: { nowrap?: boolean } = {}): LineSpec {
  return { type: 'output', content: list.map(plain).join('\n'), block: { kind: 'rows', rows: list, nowrap: options.nowrap } };
}

export const text = (content: string, type: LineSpec['type'] = 'output'): LineSpec => ({ type, content });
export const error = (content: string): LineSpec => ({ type: 'error', content });
export const success = (content: string): LineSpec => ({ type: 'success', content });

export const padEnd = (value: string, width: number) => (value.length >= width ? value : value + ' '.repeat(width - value.length));
export const padStart = (value: string, width: number) => (value.length >= width ? value : ' '.repeat(width - value.length) + value);
export const truncate = (value: string, max: number) => (value.length > max ? `${value.slice(0, Math.max(0, max - 1))}…` : value);

/** Greedy word wrap. */
export function wrap(value: string, width: number): string[] {
  const out: string[] = [];
  let current = '';
  for (const word of value.split(/\s+/)) {
    if (!word) continue;
    if (current && current.length + 1 + word.length > width) {
      out.push(current);
      current = word;
    } else current = current ? `${current} ${word}` : word;
  }
  if (current) out.push(current);
  return out;
}

/** Short deterministic 7-hex hash (FNV-1a, two rounds) for the git log. */
export function shortHash(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ code, 0x01000193) >>> 0;
    h2 = Math.imul(h2 + code, 0x85ebca6b) >>> 0;
  }
  return ((h1 ^ h2) >>> 0).toString(16).padStart(8, '0').slice(0, 7);
}

export function formatElapsed(seconds: number) {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  return h ? `${h}h ${m}m ${sec}s` : m ? `${m}m ${sec}s` : `${sec}s`;
}

export function timeAgo(iso: string, now = Date.now()): string {
  const diff = Math.max(0, now - new Date(iso).getTime()) / 1000;
  if (diff < 3600) return `${Math.max(1, Math.floor(diff / 60))}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  if (diff < 86400 * 60) return `${Math.floor(diff / 86400)}d`;
  return `${Math.floor(diff / 86400 / 30)}mo`;
}
