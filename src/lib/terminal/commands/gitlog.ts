import { profile } from '@/lib/profile';
import { projects } from '@/lib/projects';
import { dim, row, rows, s, shortHash, text } from '../fmt';
import type { CommandDef, Row, Tone } from '../types';

interface Entry {
  sort: string;
  date: string;
  kind: 'role' | 'edu' | 'project' | 'pr';
  message: string;
  scope?: string;
  url?: string;
  refs?: string[];
}

const MONTHS: Record<string, string> = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };

function monthKey(period: string): string {
  const match = /([A-Z][a-z]{2})\s+(\d{4})/.exec(period);
  if (match) return `${match[2]}-${MONTHS[match[1]]}`;
  const year = /(\d{4})/.exec(period);
  return year ? `${year[1]}-00` : '0000-00';
}

function entries(): Entry[] {
  const list: Entry[] = [];
  for (const pr of profile.upstream) {
    list.push({
      sort: `${pr.merged}-${String(pr.number).padStart(6, '0')}`,
      date: pr.merged,
      kind: 'pr',
      scope: `${pr.repo.split('/')[1]}#${pr.number}`,
      message: pr.title,
      url: pr.url,
    });
  }
  const latest = profile.experience[0];
  profile.experience.forEach((role, index) => {
    const start = role.period.split(/[—–]/)[0].trim();
    list.push({
      sort: `${monthKey(start)}-9`,
      date: start,
      kind: 'role',
      message: `${role.role} @ ${role.organization}`,
      refs: index === 0 && latest ? ['tag: current-role'] : undefined,
    });
  });
  list.push({
    sort: `${profile.education.years.slice(0, 4)}-00-0`,
    date: profile.education.years.slice(0, 4),
    kind: 'edu',
    message: `Begin ${profile.education.degree.replace('Bachelor of Technology in', 'B.Tech,')} · ${profile.education.institution}`,
  });
  for (const project of projects.filter((p) => p.year)) {
    list.push({
      sort: `${project.year}-00-1-${project.name}`,
      date: project.year!,
      kind: 'project',
      message: `Launch ${project.name}: ${project.category.split('·').pop()?.trim().toLowerCase()}`,
      url: project.githubUrl,
    });
  }
  return list.sort((a, b) => (a.sort < b.sort ? 1 : -1));
}

const kindTone: Record<Entry['kind'], Tone> = { role: 'green', edu: 'blue', project: 'magenta', pr: 'cyan' };
const kindLabel: Record<Entry['kind'], string> = { role: 'career', edu: 'edu', project: 'launch', pr: 'merged' };

export const git: CommandDef = {
  name: 'git',
  group: 'Profile',
  label: 'git log',
  helpRun: 'git log',
  summary: 'git log: the career as a commit graph',
  usage: 'git log [--oneline]',
  details: ['Every commit is a real item: roles, education, project launches and merged upstream pull requests.', 'Hashes are derived from the item text, so they are stable. Dates are shown only where they are known.'],
  examples: ['git log', 'git log --oneline'],
  run(ctx) {
    const [sub] = ctx.args;
    if (sub === 'status') {
      return { lines: [rows([row(s('On branch ', 'dim'), s('main', 'green')), row(dim('nothing to commit, working tree clean'))])] };
    }
    if (sub && sub !== 'log') return { lines: [text(`git: '${sub}' is not supported here. Try: git log`, 'error')], status: 'error' };

    const list = entries();
    const out: Row[] = list.map((entry, index) => {
      const hash = shortHash(`${entry.date}|${entry.message}`);
      const refs = index === 0
        ? [s('(', 'yellow'), s('HEAD -> ', 'cyan', { bold: true }), s('main', 'green', { bold: true }), s(', origin/main', 'red', { bold: true }), s(') ', 'yellow')]
        : entry.refs ? [s(`(${entry.refs.join(', ')}) `, 'yellow')] : [];
      const msg = entry.scope
        ? [s(`${entry.scope} `, 'cyan'), s(entry.message, 'fg', entry.url ? { href: entry.url } : undefined)]
        : [s(entry.message, 'fg', entry.url && entry.kind === 'project' ? { href: entry.url } : undefined)];
      return row(
        s('* ', 'accent', { bold: true }),
        s(`${hash} `, 'yellow'),
        ...refs,
        s(`${kindLabel[entry.kind].padEnd(7)}`, kindTone[entry.kind]),
        ...msg,
        dim(`  ${entry.date}`),
      );
    });
    return { lines: [rows(out)] };
  },
};
