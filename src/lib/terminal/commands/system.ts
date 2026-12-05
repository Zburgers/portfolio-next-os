import { cmd, dim, error, formatElapsed, row, rows, s, text, padStart } from '../fmt';
import { findProject, projectSlug } from '../fs';
import type { CommandDef } from '../types';

export const OPEN_TARGETS = ['resume', 'projects', 'contact', 'blog', 'github', 'linkedin', 'x'];

const openAliases: Record<string, string> = {
  resume: 'resume', 'resume.pdf': 'resume', cv: 'resume', projects: 'projects', work: 'projects',
  contact: 'contact', email: 'contact', mail: 'contact', blog: 'blog', github: 'github', linkedin: 'linkedin', x: 'x', twitter: 'x',
};

export const open: CommandDef = {
  name: 'open',
  aliases: ['xdg-open'],
  group: 'Profile',
  label: 'open <target>',
  helpRun: 'open resume',
  summary: 'Open resume, projects, contact, social links or one project',
  usage: 'open resume | projects | contact | blog | github | linkedin | x | <project>',
  examples: ['open resume', 'open crip-wallet'],
  run(ctx) {
    const requested = (ctx.args[0] ?? '').toLowerCase();
    const item = openAliases[requested];
    if (item) {
      ctx.open(item);
      return { lines: [rows([row(s('→ ', 'accent'), `Opening ${item}…`)])], status: 'success' };
    }
    const project = requested ? findProject(ctx.args.join(' ')) : undefined;
    if (project) {
      ctx.open(`project:${projectSlug(project.name)}`);
      return { lines: [rows([row(s('→ ', 'accent'), `Opening ${project.name}…`)])], status: 'success' };
    }
    return { lines: [error('Usage: open resume | projects | contact | blog | github | linkedin | x | <project>')], status: 'error' };
  },
};

export const clear: CommandDef = {
  name: 'clear',
  aliases: ['cls'],
  group: 'System',
  helpRun: 'clear',
  summary: 'Clear the screen (Ctrl+L)',
  run(ctx) { ctx.clear(); },
};

export const echo: CommandDef = {
  name: 'echo',
  group: 'System',
  summary: 'Print text',
  usage: 'echo <text>',
  run(ctx) { return { lines: [text(ctx.args.join(' '))] }; },
};

export const date: CommandDef = {
  name: 'date',
  group: 'System',
  summary: 'Current date and time',
  run() { return { lines: [text(new Date().toString())] }; },
};

export const hostname: CommandDef = {
  name: 'hostname',
  group: 'System',
  summary: 'Print the host name',
  run(ctx) { return { lines: [text(ctx.host)] }; },
};

export const uname: CommandDef = {
  name: 'uname',
  group: 'System',
  summary: 'Print system information (-a for all)',
  run(ctx) {
    return { lines: [text(ctx.args.includes('-a') ? `Next OS ${ctx.host} Next.js-15.5 React-19 #1 SMP browser Fedora-42-based` : 'Next OS')] };
  },
};

export const uptime: CommandDef = {
  name: 'uptime',
  group: 'System',
  summary: 'Time since this page loaded',
  run() {
    const seconds = typeof performance === 'undefined' ? 0 : performance.now() / 1000;
    return { lines: [rows([row(s('up ', 'dim'), s(formatElapsed(seconds), 'green'), dim('  (since page load)'))])] };
  },
};

export const history: CommandDef = {
  name: 'history',
  group: 'System',
  summary: 'Previous commands (click to rerun)',
  run(ctx) {
    if (!ctx.history.length) return { lines: [text('history is empty')] };
    return { lines: [rows(ctx.history.map((entry, i) => row(s(`${padStart(String(i + 1), 4)}  `, 'dim'), cmd(entry, entry, 'fg'))))] };
  },
};

export const exit: CommandDef = {
  name: 'exit',
  aliases: ['logout', 'quit'],
  group: 'System',
  summary: 'Close this terminal',
  run(ctx) {
    if (ctx.variant === 'brand') {
      return { lines: [rows([row(s('logout: ', 'accent'), 'this shell is part of the page, so there is nowhere to go.'), row(dim('Try '), cmd('startx'), dim(' for the desktop.'))])] };
    }
    ctx.exit();
  },
};

export const startx: CommandDef = {
  name: 'startx',
  aliases: ['startgui'],
  group: 'System',
  summary: 'Boot the full desktop (Next OS at /os)',
  usage: 'startx',
  details: ['Starts the graphical session: the same portfolio as a Fedora/GNOME-style desktop with windows, a dock and a terminal.'],
  run(ctx) {
    if (ctx.variant === 'os') {
      return { lines: [error('startx: already inside a graphical session (X server is running)')], status: 'error' };
    }
    setTimeout(() => ctx.open('startx'), 900);
    return {
      lines: [rows([
        row(s('[  ok  ] ', 'green'), 'Reached target Graphical Interface'),
        row(s('[  ok  ] ', 'green'), 'Started GNOME Display Manager'),
        row(s('[ .... ] ', 'accent'), 'Starting Next OS at ', s('/os', 'accent', { bold: true }), s('…', 'dim')),
      ])],
      status: 'success',
    };
  },
};
