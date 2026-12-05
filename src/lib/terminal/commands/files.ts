import { baseName, canon, fileSize, kindOf, projectSlug, readFile, readdir, resolvePath, findProject } from '../fs';
import { cmd, dim, error, padEnd, padStart, row, rows, s, text } from '../fmt';
import type { CommandDef, CommandContext, Row, Segment } from '../types';

function entrySegment(display: string, isDir: boolean, name: string, command: string): Segment {
  if (isDir) return { text: `${display}/`, tone: 'blue', bold: true, command };
  if (name.endsWith('.pdf')) return { text: display, tone: 'red', command };
  if (name.endsWith('.md')) return { text: display, tone: 'fg', command };
  return { text: display, tone: 'fg', command };
}

const join = (dir: string, name: string) => (dir === '~' ? `~/${name}` : `${dir}/${name}`);
const relativeCommand = (path: string, cwd: string, isDir: boolean) => {
  const rel = cwd === '~' ? path.slice(2) : path.startsWith(`${cwd}/`) ? path.slice(cwd.length + 1) : path;
  return `${isDir ? 'cd' : 'cat'} ${rel}`;
};

const stamp = () => {
  const d = new Date();
  const month = d.toLocaleString('en-US', { month: 'short' });
  return `${month} ${String(d.getDate()).padStart(2)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export const cd: CommandDef = {
  name: 'cd',
  group: 'Files',
  label: 'cd <path>',
  helpRun: 'cd projects',
  summary: 'Change directory',
  usage: 'cd [path]',
  run(ctx) {
    const input = ctx.args.join(' ');
    const path = resolvePath(input, ctx.cwd, ctx.user);
    if (path && kindOf(path) === 'dir') {
      ctx.setCwd(path);
      return;
    }
    return { lines: [error(`cd: ${input || '(home)'}: no such directory`)], status: 'error' };
  },
};

export const pwd: CommandDef = {
  name: 'pwd',
  group: 'Files',
  summary: 'Print working directory',
  run(ctx) {
    return { lines: [text(ctx.cwd === '~' ? `/home/${ctx.user}` : `/home/${ctx.user}/${ctx.cwd.slice(2)}`)] };
  },
};

export const ls: CommandDef = {
  name: 'ls',
  aliases: ['ll', 'dir'],
  group: 'Files',
  summary: 'List files; -l long format, -a all',
  usage: 'ls [-la] [path]',
  examples: ['ls', 'ls -la projects', 'll'],
  run(ctx) {
    const flags = ctx.args.filter((a) => a.startsWith('-')).join('');
    const long = flags.includes('l') || ctx.raw.trim().startsWith('ll');
    const all = flags.includes('a');
    const requested = ctx.args.find((a) => !a.startsWith('-'));
    const path = requested ? resolvePath(requested, ctx.cwd, ctx.user) : ctx.cwd;
    if (!path || !kindOf(path)) return { lines: [error(`ls: cannot access '${requested}': No such file or directory`)], status: 'error' };
    if (kindOf(path) === 'file') return { lines: [rows([row(entrySegment(baseName(path), false, baseName(path), `cat ${requested}`))])] };

    const entries = readdir(path);
    if (!long) {
      const names: Segment[] = [
        ...(all ? [entrySegment('.', true, '.', 'ls'), entrySegment('..', true, '..', 'cd ..')].map((seg) => ({ ...seg, text: seg.text.replace(/\/$/, '') + '/' })) : []),
        ...entries.map((e) => entrySegment(e.name, e.isDir, e.name, relativeCommand(join(path, e.name), ctx.cwd, e.isDir))),
      ];
      return { lines: [rows([row(...names.flatMap((seg, i) => (i ? [s('   '), seg] : [seg])))])] };
    }
    const dirs = [...(all ? [{ name: '.', isDir: true }, { name: '..', isDir: true }] : []), ...entries];
    const when = stamp();
    const out: Row[] = [row(dim(`total ${entries.length * 4}`))];
    for (const e of dirs) {
      const full = join(path, e.name);
      const size = e.isDir ? 4096 : fileSize(full);
      out.push(row(
        s(e.isDir ? 'drwxr-xr-x' : '-rw-r--r--', e.isDir ? 'blue' : 'dim'),
        s(' 1 ', 'dim'),
        s(padEnd(ctx.user, 10), 'yellow'),
        s(padEnd(ctx.user, 10), 'yellow'),
        s(padStart(size === undefined ? '-' : String(size), 6) + ' ', 'green'),
        s(when + ' ', 'dim'),
        entrySegment(e.name, e.isDir, e.name, e.name === '.' || e.name === '..' ? 'ls' : relativeCommand(full, ctx.cwd, e.isDir)),
      ));
    }
    return { lines: [rows(out, { nowrap: true })] };
  },
};

function treeRows(path: string, prefix: string, counts: { dirs: number; files: number }, cwd: string): Row[] {
  const entries = readdir(path);
  const out: Row[] = [];
  entries.forEach((e, i) => {
    const last = i === entries.length - 1;
    const full = join(path, e.name);
    counts[e.isDir ? 'dirs' : 'files'] += 1;
    out.push(row(
      s(prefix + (last ? '└── ' : '├── '), 'dim'),
      entrySegment(e.name, e.isDir, e.name, relativeCommand(full, cwd, e.isDir)),
    ));
    if (e.isDir) out.push(...treeRows(full, prefix + (last ? '    ' : '│   '), counts, cwd));
  });
  return out;
}

export const tree: CommandDef = {
  name: 'tree',
  group: 'Files',
  summary: 'Show the directory tree',
  usage: 'tree [path]',
  run(ctx) {
    const requested = ctx.args.find((a) => !a.startsWith('-'));
    const path = requested ? resolvePath(requested, ctx.cwd, ctx.user) : ctx.cwd;
    if (!path || kindOf(path) !== 'dir') return { lines: [error(`${requested ?? path} [error opening dir]`)], status: 'error' };
    const counts = { dirs: 0, files: 0 };
    const body = treeRows(path, '', counts, ctx.cwd);
    return {
      lines: [rows([
        row(s(path === '~' ? '~' : path, 'blue', { bold: true })),
        ...body,
        row(''),
        row(dim(`${counts.dirs} directories, ${counts.files} files`)),
      ], { nowrap: true })],
    };
  },
};

export const cat: CommandDef = {
  name: 'cat',
  aliases: ['bat', 'less', 'more'],
  group: 'Files',
  label: 'cat <file>',
  helpRun: 'cat about.md',
  summary: 'Print a file: about.md, experience.md, links.md, a project README',
  usage: 'cat <file> | cat <project>/README.md | cat readme <project>',
  examples: ['cat about.md', 'cat projects/crip-wallet/README.md', 'cat readme openiq'],
  run(ctx: CommandContext) {
    const [first, ...rest] = ctx.args;
    if (!first) return { lines: [text('Usage: cat <file> | cat readme <project>')] };
    if (['readme', 'project-readme'].includes(first.toLowerCase())) {
      const project = findProject(rest.join(' '));
      if (!project) return { lines: [error(rest.length ? `cat: ${rest.join(' ')}: no such project` : 'Usage: cat readme <project name or slug>')], status: 'error' };
      return { lines: [rows(readFile(`~/projects/${projectSlug(project.name)}/README.md`) ?? [])] };
    }
    const requested = ctx.args.join(' ');
    let path = resolvePath(requested, ctx.cwd, ctx.user);
    if (path && canon(path) === '~/profile.md') path = '~/about.md';
    if (path && canon(path) === '~/resume.pdf') {
      return { lines: [rows([row(s('resume.pdf', 'red'), ' is a PDF. Run ', cmd('open resume'), ' to view it.')])] };
    }
    if (path && kindOf(path) === 'dir') return { lines: [error(`cat: ${requested}: Is a directory`)], status: 'error' };
    const content = path ? readFile(path) : undefined;
    if (!content) return { lines: [error(`cat: ${requested}: No such file or directory`)], status: 'error' };
    return { lines: [rows(content)] };
  },
};
