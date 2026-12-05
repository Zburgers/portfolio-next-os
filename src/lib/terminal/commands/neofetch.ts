import { profile } from '@/lib/profile';
import { siteHost, siteUrl } from '@/lib/site';
import { projects } from '@/lib/projects';
import { logoArt } from '../art';
import { formatElapsed, row, s } from '../fmt';
import type { CommandDef, Row, Segment } from '../types';

let nowCursor = 0;

const key = (label: string): Segment => ({ text: label.padEnd(14), tone: 'accent', bold: true });

export function buildNeofetch(user: string, host: string, short: boolean, brand = false): Row[] {
  const nav = typeof navigator === 'undefined' ? undefined : (navigator as Navigator & { deviceMemory?: number });
  const width = typeof window === 'undefined' ? 0 : window.innerWidth;
  const height = typeof window === 'undefined' ? 0 : window.innerHeight;
  const uptime = typeof performance === 'undefined' ? 0 : performance.now() / 1000;
  const now = profile.now[nowCursor % profile.now.length];
  nowCursor += 1;
  const contributions = profile.stats[0];
  const merged = profile.stats[1];
  const title = `${user}@${host}`;

  const rowsAll: Row[] = [
    row(s(user, 'accent', { bold: true }), s('@', 'dim'), s(host, 'accent', { bold: true })),
    row(s('─'.repeat(title.length), 'dim')),
    row(key('OS'), brand ? 'Next OS · Fedora 42 based (run startx)' : 'Next OS · Fedora 42 based'),
    row(key('Host'), s(siteHost, 'cyan', { href: siteUrl })),
    row(key('Kernel'), 'Next.js 15.5 / React 19'),
    row(key('Uptime'), formatElapsed(uptime)),
    row(key('Packages'), `${projects.length} projects (dnf)`),
    row(key('Shell'), profile.shell),
    ...(width ? [row(key('Resolution'), `${width}x${height}`)] : []),
    row(key('DE'), 'GNOME-ish'),
    row(key('Terminal'), 'next-os-term'),
    ...(nav?.hardwareConcurrency ? [row(key('CPU'), `${nav.hardwareConcurrency} threads (browser)`)] : []),
    ...(nav?.deviceMemory ? [row(key('Memory'), `${nav.deviceMemory}${nav.deviceMemory >= 8 ? '+' : ''} GiB (browser-reported)`)] : []),
    row(key('Role'), profile.title),
    row(key('Location'), profile.location),
    row(key('Now'), s(now, 'green')),
    row(key('Languages'), profile.languages.join(', ')),
    row(key('Contributions'), `${contributions.value} in 2026 · ${merged.value} merged upstream PRs`),
  ];

  const shortKeys = new Set(['OS', 'Role', 'Location', 'Shell', 'Now', 'Contributions']);
  const info = short
    ? rowsAll.filter((r, i) => i < 2 || shortKeys.has(r[0].text.trim()))
    : rowsAll;

  const swatches = (from: number): Row => row(
    ...Array.from({ length: 8 }, (_, i): Segment => ({ text: '   ', swatch: from + i })),
  );
  return [...info, row(''), swatches(0), swatches(8)];
}

export const neofetch: CommandDef = {
  name: 'neofetch',
  aliases: ['fastfetch'],
  group: 'System',
  summary: 'System and profile summary with the NK logo',
  usage: 'neofetch [--short]',
  details: ['Prints the Next OS summary: the machine on the left side of the screen, the engineer on the right.', 'Uptime, resolution, CPU threads and memory are read live from your browser.'],
  run(ctx) {
    const short = ctx.args.includes('--short') || ctx.args.includes('-s');
    const brand = ctx.variant === 'brand';
    const info = buildNeofetch(ctx.user, ctx.host, short, brand);
    return {
      lines: [{
        type: 'output',
        content: info.map((r) => r.map((seg) => seg.text).join('')).join('\n'),
        block: { kind: 'neofetch', art: brand ? [] : logoArt(), info, compact: short, animated: brand ? 'moon' : undefined },
      }],
    };
  },
};
