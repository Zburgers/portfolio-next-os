import { projects } from '@/lib/projects';
import { dim, formatElapsed, padEnd, padStart, row, rows, s, timeAgo, truncate, cmd } from '../fmt';
import { projectSlug } from '../fs';
import type { CommandDef, Row, Segment } from '../types';

const SPARK = '▁▂▃▄▅▆▇█';

const spark = (values: number[]) => {
  const max = Math.max(1, ...values);
  return values.map((v) => (v === 0 ? '▁' : SPARK[Math.min(SPARK.length - 1, Math.ceil((v / max) * (SPARK.length - 1)))])).join('');
};

const bar = (ratio: number, width: number): Segment[] => {
  const filled = Math.round(Math.max(0, Math.min(1, ratio)) * width);
  return [
    s('[', 'dim'),
    s('|'.repeat(filled), 'green'),
    s(' '.repeat(width - filled), 'dim'),
    s(']', 'dim'),
  ];
};

const header = (text: string): Row => [{ text, color: 'var(--tm-bg)', background: 'var(--tm-c2)', bold: true }];

export const htop: CommandDef = {
  name: 'htop',
  aliases: ['top', 'btop'],
  group: 'System',
  summary: 'Live snapshot: GitHub repos as processes',
  usage: 'htop',
  details: ['Repositories are the processes. R means pushed within 7 days, S means sleeping. Data comes from the public GitHub activity feed; if that is unreachable the portfolio index is shown instead.'],
  run(ctx) {
    const data = ctx.activity;
    const nav = typeof navigator === 'undefined' ? undefined : navigator;
    const perf = typeof performance === 'undefined' ? undefined : (performance as Performance & { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } });
    const now = Date.now();
    const processes = data?.repos.length
      ? data.repos.slice(0, 12).map((repo) => ({
          name: repo.fullName,
          lang: repo.language ?? '-',
          stars: String(repo.stars),
          pushed: timeAgo(repo.pushedAt, now),
          running: now - new Date(repo.pushedAt).getTime() < 7 * 86400_000,
          command: `dnf info ${projectSlug(repo.name)}`,
          known: projects.some((p) => projectSlug(p.name) === repo.name.toLowerCase()),
        }))
      : projects.filter((p) => p.githubUrl).slice(0, 12).map((p) => ({
          name: p.githubUrl!.replace('https://github.com/', ''),
          lang: p.techStack[0],
          stars: '-',
          pushed: p.year ?? '-',
          running: p.status === 'active',
          command: `dnf info ${projectSlug(p.name)}`,
          known: true,
        }));
    const active = processes.filter((p) => p.running).length;
    const daily = data?.daily.map((d) => d.count) ?? [];
    const out: Row[] = [];
    out.push(row(s(' Repos ', 'accent', { bold: true }), ...bar(processes.length ? active / processes.length : 0, 24), s(`  ${processes.length} tracked · ${active} running`, 'fg')));
    if (daily.length) {
      const total = daily.reduce((a, b) => a + b, 0);
      out.push(row(s(' 30d   ', 'accent', { bold: true }), s(spark(daily), 'cyan'), s(`  ${total} public events · peak ${Math.max(...daily)}/day`, 'fg')));
    }
    const heap = perf?.memory ? `${Math.round(perf.memory.usedJSHeapSize / 1048576)}M heap` : undefined;
    out.push(row(
      s(' Sys   ', 'accent', { bold: true }),
      s(`up ${formatElapsed(typeof performance === 'undefined' ? 0 : performance.now() / 1000)}`, 'fg'),
      s(`  ${nav?.hardwareConcurrency ?? '?'} threads`, 'fg'),
      ...(heap ? [s(`  ${heap}`, 'fg')] : []),
      ...(data ? [dim(`  fetched ${timeAgo(data.fetchedAt, now)} ago${data.stale ? ' · cached' : ''}`)] : [dim(ctx.activityLoading ? '  fetching GitHub…' : '  GitHub offline · portfolio index')]),
    ));
    out.push(row(''));
    out.push(header(`${padStart('PID', 4)} ${padEnd('USER', 10)} S ${padStart('STAR', 4)}  ${padEnd('LANG', 11)} ${padStart('PUSHED', 6)}  COMMAND${' '.repeat(40)}`));
    processes.forEach((p, i) => {
      out.push(row(
        s(padStart(String(i + 1), 4), 'cyan'),
        s(` ${padEnd(ctx.user, 10)} `, 'fg'),
        s(p.running ? 'R' : 'S', p.running ? 'green' : 'dim', { bold: p.running }),
        s(` ${padStart(p.stars, 4)}  `, 'yellow'),
        s(`${padEnd(truncate(p.lang, 11), 11)} `, 'magenta'),
        s(`${padStart(p.pushed, 6)}  `, 'fg'),
        p.known ? cmd(p.name, p.command, p.running ? 'green' : 'fg') : s(p.name, p.running ? 'green' : 'fg'),
      ));
    });
    if (data?.events.length) {
      out.push(row(''));
      out.push(header(`${padEnd('RECENT EVENTS', 12)}${' '.repeat(80)}`));
      for (const event of data.events.slice(0, 4)) {
        out.push(row(
          s(padStart(timeAgo(event.createdAt, now), 4) + ' ', 'dim'),
          s(padEnd(event.type, 8), 'blue'),
          s(`${event.repo.split('/')[1] ?? event.repo}  `, 'cyan', event.url ? { href: event.url } : undefined),
          s(truncate(event.summary, 60), 'fg'),
        ));
      }
    }
    out.push(row(''));
    out.push(row(cmd('F5 refresh', 'htop', 'yellow'), s('   '), cmd('F10 neofetch', 'neofetch', 'yellow'), s('   '), cmd('dnf list installed', 'dnf list installed', 'yellow')));
    return { lines: [rows(out, { nowrap: true })] };
  },
};
