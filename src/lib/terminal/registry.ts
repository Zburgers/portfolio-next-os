import { cmd, dim, error, padEnd, row, rows, s, text, wrap, bold } from './fmt';
import { projectSlugs, readdir, resolvePath, kindOf } from './fs';
import { dnf } from './commands/dnf';
import { cat, cd, ls, pwd, tree } from './commands/files';
import { fun } from './commands/fun';
import { git } from './commands/gitlog';
import { htop } from './commands/monitor';
import { neofetch } from './commands/neofetch';
import { blog, certs, contact, now, projectsCmd, skills, stats, upstream, whoami } from './commands/profile';
import { clear, date, echo, exit, history, hostname, open, OPEN_TARGETS, startx, uname, uptime } from './commands/system';
import { TERMINAL_THEMES } from './themes';
import type { CommandDef, CommandGroup, Row } from './types';

const help: CommandDef = {
  name: 'help',
  aliases: ['?'],
  group: 'System',
  summary: 'This list',
  usage: 'help [command]',
  run(ctx) {
    if (ctx.args[0]) return manPage(ctx.args[0]);
    const groups: CommandGroup[] = ['Profile', 'Packages', 'Files', 'System', 'Fun'];
    const out: Row[] = [row(bold('Next OS terminal', 'accent'), dim('  ·  click a command or type it')), row('')];
    for (const group of groups) {
      const list = COMMANDS.filter((c) => c.group === group && !c.hidden);
      out.push(row(s(group.toUpperCase(), 'dim', { bold: true })));
      for (const c of list) {
        out.push(row(s('  '), cmd(padEnd(c.label ?? c.name, 20), c.helpRun ?? c.name, 'accent'), s(c.summary, 'fg')));
      }
      out.push(row(''));
    }
    out.push(
      row(s('Keys  ', 'dim'), s('Tab', 'yellow'), ' complete  ', s('↑ ↓', 'yellow'), ' history  ', s('→', 'yellow'), ' accept suggestion  ', s('Ctrl+L', 'yellow'), ' clear  ', s('Ctrl+C', 'yellow'), ' cancel'),
      row(s('Try   ', 'dim'), cmd('neofetch'), s('  '), cmd('git log'), s('  '), cmd('dnf info crip-wallet'), s('  '), cmd('htop'), s('  '), cmd('theme catppuccin'), s('  '), cmd('tuxsay hello')),
    );
    return { lines: [rows(out, { nowrap: true })] };
  },
};

function manPage(name: string) {
  const def = findCommand(name);
  if (!def) return { lines: [error(`No manual entry for ${name}`)], status: 'error' as const };
  const title = def.name.toUpperCase();
  const out: Row[] = [
    row(s(`${title}(1)`, 'dim'), s(' '.repeat(26)), s('Next OS Manual', 'dim'), s(' '.repeat(26)), s(`${title}(1)`, 'dim')),
    row(''),
    row(bold('NAME', 'accent')),
    row(`       ${def.name} - ${def.summary}`),
    row(''),
    row(bold('SYNOPSIS', 'accent')),
    row('       ', s(def.usage ?? def.name, 'green')),
    row(''),
    row(bold('DESCRIPTION', 'accent')),
    ...(def.details ?? [def.summary + '.']).flatMap((paragraph) => [...wrap(paragraph, 80).map((line) => row('       ' + line)), row('')]),
  ];
  if (def.aliases?.length) out.push(row(bold('ALIASES', 'accent')), row('       ', s(def.aliases.join(', '), 'cyan')), row(''));
  if (def.examples?.length) {
    out.push(row(bold('EXAMPLES', 'accent')), ...def.examples.map((example) => row('       ', cmd(example, example, 'green'))), row(''));
  }
  return { lines: [rows(out, { nowrap: true })] };
}

const man: CommandDef = {
  name: 'man',
  group: 'System',
  summary: 'Manual page for a command',
  usage: 'man <command>',
  examples: ['man neofetch', 'man dnf'],
  run(ctx) {
    if (!ctx.args[0]) return { lines: [text('What manual page do you want? Try: man neofetch')], status: 'error' };
    return manPage(ctx.args[0]);
  },
};

export const COMMANDS: CommandDef[] = [
  neofetch, git, dnf, htop, stats, now, upstream, certs, contact, projectsCmd, skills, blog, open, whoami,
  ls, cd, pwd, tree, cat,
  help, man, clear, echo, date, hostname, uname, uptime, history, exit, startx,
  ...fun,
];

const byName = new Map<string, CommandDef>();
for (const def of COMMANDS) {
  byName.set(def.name, def);
  for (const alias of def.aliases ?? []) byName.set(alias, def);
}

export const findCommand = (name: string) => byName.get(name.toLowerCase());
export const commandNames = () => [...byName.keys()].filter((name) => !byName.get(name)?.hidden || name === byName.get(name)?.name);

/* ---------- did you mean ---------- */

function distance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)] as number[]);
  for (let j = 1; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return dp[a.length][b.length];
}

export function closestCommand(input: string): string | undefined {
  const q = input.toLowerCase();
  let best: { name: string; score: number } | undefined;
  for (const name of commandNames()) {
    const score = name.startsWith(q) || q.startsWith(name) ? 1 : distance(q, name);
    if (!best || score < best.score) best = { name, score };
  }
  const limit = q.length <= 3 ? 1 : 2;
  return best && best.score <= limit ? best.name : undefined;
}

/* ---------- completion ---------- */

function completePath(word: string, cwd: string, user: string, dirsOnly: boolean): string[] {
  const slash = word.lastIndexOf('/');
  const dirPart = slash >= 0 ? word.slice(0, slash + 1) : '';
  const namePart = slash >= 0 ? word.slice(slash + 1) : word;
  const dir = resolvePath(dirPart || '.', cwd, user);
  if (!dir || kindOf(dir) !== 'dir') return [];
  const entries = readdir(dir).filter((e) => (!dirsOnly || e.isDir) && e.name.toLowerCase().startsWith(namePart.toLowerCase()));
  return entries.map((e) => `${dirPart}${e.name}${e.isDir ? '/' : ''}`);
}

/** Returns the full-line replacements for the given input. */
export function completeLine(input: string, cwd: string, user: string): string[] {
  const lastSpace = input.lastIndexOf(' ');
  const head = lastSpace >= 0 ? input.slice(0, lastSpace + 1) : '';
  const word = input.slice(head.length);
  const words = head.trim() ? head.trim().split(/\s+/) : [];
  const withHead = (candidates: string[]) => candidates.map((candidate) => head + candidate);

  if (!words.length) {
    return [...new Set(commandNames().filter((name) => name.startsWith(word.toLowerCase())))].sort().map((name) => name);
  }
  const name = findCommand(words[0])?.name ?? words[0];
  const startsWith = (list: string[]) => list.filter((item) => item.toLowerCase().startsWith(word.toLowerCase()));
  switch (name) {
    case 'cd': return words.length === 1 ? withHead(completePath(word, cwd, user, true)) : [];
    case 'ls': case 'tree': return withHead(completePath(word, cwd, user, true));
    case 'cat': {
      if (words[1]?.toLowerCase() === 'readme') return withHead(startsWith(projectSlugs));
      const paths = completePath(word, cwd, user, false);
      return withHead(words.length === 1 && 'readme'.startsWith(word.toLowerCase()) && !word.includes('/') ? [...paths, 'readme'] : paths);
    }
    case 'open': return words.length === 1 ? withHead(startsWith([...OPEN_TARGETS, ...projectSlugs])) : [];
    case 'dnf': {
      if (words.length === 1) return withHead(startsWith(['list installed', 'info', 'install', 'search']).map((c) => c));
      if (words[1] === 'list' && words.length === 2) return withHead(startsWith(['installed']));
      if (['info', 'install'].includes(words[1]) && words.length === 2) return withHead(startsWith(projectSlugs));
      return [];
    }
    case 'git': return words.length === 1 ? withHead(startsWith(['log', 'status'])) : [];
    case 'theme': return words.length === 1 ? withHead(startsWith(TERMINAL_THEMES.map((t) => t.id))) : [];
    case 'man': case 'help': return words.length === 1 ? withHead(startsWith(commandNames())) : [];
    case 'sudo': return words.length === 1 ? withHead(startsWith(commandNames())) : [];
    case 'neofetch': return withHead(startsWith(['--short']));
    default: return [];
  }
}

