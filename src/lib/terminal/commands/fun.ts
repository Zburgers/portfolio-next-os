import { profile } from '@/lib/profile';
import { TUX } from '../art';
import { cmd, dim, error, padEnd, row, rows, s, text, wrap } from '../fmt';
import { TERMINAL_THEMES, findTheme } from '../themes';
import type { CommandDef, Row } from '../types';

export const tuxsay: CommandDef = {
  name: 'tuxsay',
  aliases: ['cowsay'],
  group: 'Fun',
  label: 'tuxsay <msg>',
  helpRun: 'tuxsay hello, world',
  summary: 'Tux says something',
  usage: 'tuxsay [message]',
  examples: ['tuxsay hire nakshatra'],
  run(ctx) {
    const message = ctx.args.join(' ') || profile.now[Math.floor(Math.random() * profile.now.length)];
    const lines = wrap(message, 38);
    const width = Math.max(...lines.map((l) => l.length));
    const bubble: Row[] = [
      row(s(` ${'_'.repeat(width + 2)}`, 'dim')),
      ...lines.map((line, i) => {
        const [l, r] = lines.length === 1 ? ['<', '>'] : i === 0 ? ['/', '\\'] : i === lines.length - 1 ? ['\\', '/'] : ['|', '|'];
        return row(s(`${l} `, 'dim'), line + ' '.repeat(width - line.length), s(` ${r}`, 'dim'));
      }),
      row(s(` ${'-'.repeat(width + 2)}`, 'dim')),
      row(s('   \\', 'dim')),
      row(s('    \\', 'dim')),
      ...TUX.map((t) => row(s(`  ${t.text}`, t.tone, { bold: true }))),
    ];
    return { lines: [rows(bubble, { nowrap: true })] };
  },
};

export const matrix: CommandDef = {
  name: 'matrix',
  group: 'Fun',
  summary: 'Digital rain. Any key stops it',
  run() {
    return { lines: [{ type: 'output', content: 'matrix', block: { kind: 'matrix' } }] };
  },
};

export const theme: CommandDef = {
  name: 'theme',
  group: 'System',
  label: 'theme <name>',
  helpRun: 'theme',
  summary: 'Switch the terminal colour scheme',
  usage: 'theme [graphite|tokyo-night|catppuccin|gruvbox|dracula|nord]',
  details: ['The choice is remembered in this browser (localStorage) and applies to every terminal on the page.'],
  examples: ['theme catppuccin', 'theme nord'],
  run(ctx) {
    if (ctx.variant === 'brand') {
      return { lines: [rows([row(s('theme: ', 'accent'), 'this shell is pinned to the brand palette (bone on near-black, amber signal).'), row(dim('Run '), cmd('startx'), dim(' to open the desktop, where five colour schemes are available.'))])] };
    }
    const requested = ctx.args[0];
    if (!requested) {
      return {
        lines: [rows([
          ...TERMINAL_THEMES.map((t) => row(
            s(t.id === ctx.currentTheme ? '● ' : '○ ', t.id === ctx.currentTheme ? 'accent' : 'dim'),
            cmd(padEnd(t.id, 13), `theme ${t.id}`, 'fg'),
            ...[1, 2, 3, 4, 5, 6].map((i) => s('  ', undefined, { background: t.ansi[i] })),
            s('  ', undefined, { background: t.accent }),
            dim(`  ${t.label}`),
          )),
          row(''),
          row(dim('usage: '), s('theme <name>', 'accent')),
        ])],
      };
    }
    const found = findTheme(requested.toLowerCase());
    if (!found) return { lines: [error(`theme: unknown scheme "${requested}". Options: ${TERMINAL_THEMES.map((t) => t.id).join(', ')}`)], status: 'error' };
    ctx.setTheme(found.id);
    return { lines: [rows([row(s('✓ ', 'green'), 'theme set to ', s(found.label, 'accent', { bold: true }), dim('  (saved)'))])], status: 'success' };
  },
};

const sudoWink = (user: string) => rows([
  row(s(`${user} is not in the sudoers file.`, 'red'), ' This incident will be reported. ', s(';)', 'yellow', { bold: true })),
]);

export const sudo: CommandDef = {
  name: 'sudo',
  group: 'Fun',
  label: 'sudo <command>',
  helpRun: 'sudo make-me-a-sandwich',
  summary: 'Try it',
  usage: 'sudo <command>',
  run(ctx) {
    if (!ctx.args.length) return { lines: [text('usage: sudo <command>')] };
    ctx.askSecret(`[sudo] password for ${ctx.user}:`, () => ({
      lines: [{ ...sudoWink(ctx.user), type: 'error' }],
      status: 'panic',
    }));
  },
};

export const rm: CommandDef = {
  name: 'rm',
  group: 'Fun',
  summary: 'Remove files (do not)',
  hidden: true,
  run(ctx) {
    const joined = ctx.args.join(' ');
    if (/(^|\s)(\/|\/\*|~|~\/)(\s|$)/.test(joined) && /-\w*r/.test(joined)) {
      const doomed = ['/usr/bin', '/usr/lib', '/etc/passwd', '/home/' + ctx.user + '/profile', '/boot/vmlinuz', '/var/lib/dnf'];
      return {
        lines: [rows([
          ...doomed.map((path) => row(s('removed ', 'dim'), s(`'${path}'`, 'red'))),
          row(s('removed ', 'dim'), s('\'/\'', 'red'), s(' ...', 'dim')),
          row(''),
          row(s('Just kidding. ', 'green', { bold: true }), 'This is a browser tab; nothing was harmed. ', s('Tux has been notified.', 'yellow')),
        ])],
        status: 'panic',
      };
    }
    return { lines: [error(joined ? `rm: cannot remove '${ctx.args.filter((a) => !a.startsWith('-')).join(' ')}': Read-only file system` : 'rm: missing operand')], status: 'error' };
  },
};

export const fun: CommandDef[] = [tuxsay, matrix, theme, sudo, rm];
