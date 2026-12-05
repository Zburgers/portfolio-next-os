import { projects, type Project } from '@/lib/projects';
import { findProject, projectSlug } from '../fs';
import { cmd, dim, error, link, padEnd, row, rows, s, text, truncate, wrap } from '../fmt';
import type { CommandDef, CommandResult, Row } from '../types';

const version = (project: Project) => project.year ?? 'git';
const repoOf = (project: Project) => (project.githubUrl ? '@github' : '@homelab');

function listInstalled(): CommandResult {
  const nameWidth = Math.max(...projects.map((p) => projectSlug(p.name).length)) + 2;
  const out: Row[] = [
    row(s('Installed packages', 'accent', { bold: true })),
    ...projects.map((p) => row(
      cmd(padEnd(projectSlug(p.name), nameWidth), `dnf info ${projectSlug(p.name)}`, 'green'),
      s(padEnd(`${version(p)}.noarch`, 12), 'yellow'),
      s(padEnd(repoOf(p), 10), 'blue'),
      s(truncate(p.description, 74), 'dim'),
    )),
    row(''),
    row(dim(`${projects.length} packages. `), cmd('dnf info <name>', 'dnf info ' + projectSlug(projects[0].name), 'cyan'), dim(' for details, '), cmd('dnf install <name>', 'dnf install ' + projectSlug(projects[0].name), 'cyan'), dim(' to open one.')),
  ];
  return { lines: [rows(out, { nowrap: true })] };
}

function info(query: string): CommandResult {
  const project = findProject(query);
  if (!project) {
    return { lines: [error(`Error: No matching packages to list: ${query || '(none)'}`), text('Try "dnf list installed".')], status: 'error' };
  }
  const slug = projectSlug(project.name);
  const label = (name: string) => s(padEnd(name, 13) + ': ', 'dim');
  const desc = wrap(project.description, 78);
  const out: Row[] = [
    row(label('Name'), s(slug, 'green', { bold: true })),
    row(label('Version'), s(version(project), 'yellow')),
    row(label('Release'), s('1.next-os', 'dim')),
    row(label('Architecture'), 'noarch'),
    row(label('From repo'), s(repoOf(project), 'blue')),
    row(label('Category'), project.category),
    ...(project.status ? [row(label('Status'), project.status)] : []),
    row(label('Summary'), (() => { const first = project.description.split(/(?<=\.)\s/)[0]; return first.length > 74 ? first.slice(0, 73).trimEnd() + '…' : first; })()),
    ...(project.githubUrl ? [row(label('Source'), link(project.githubUrl, project.githubUrl))] : []),
    ...(project.liveUrl || !project.githubUrl ? [row(label('URL'), project.liveUrl ? link(project.liveUrl, project.liveUrl) : dim('none (private)'))] : []),
    row(label('Requires'), s(project.techStack[0], 'cyan')),
    ...project.techStack.slice(1).map((tech) => row(label(''), s(tech, 'cyan'))),
    row(label('Description'), desc[0] ?? ''),
    ...desc.slice(1).map((line) => row(label(''), line)),
    row(''),
    row(cmd(`dnf install ${slug}`, `dnf install ${slug}`), dim('   open this project')),
  ];
  return { lines: [rows(out)] };
}

export const dnf: CommandDef = {
  name: 'dnf',
  aliases: ['yum'],
  group: 'Packages',
  label: 'dnf list installed',
  helpRun: 'dnf list installed',
  summary: 'Projects as packages: list, info, install, search',
  usage: 'dnf list installed | dnf info <project> | dnf install <project> | dnf search <term>',
  details: ['Every project is an installed package. The version is the project year; "git" means a rolling HEAD with no tagged year.', '"Requires" is the tech stack. "install" opens the live site, or the repository when there is none.'],
  examples: ['dnf list installed', 'dnf info crip-wallet', 'dnf install sandlabx'],
  run(ctx) {
    const [sub, ...rest] = ctx.args;
    const target = rest.filter((a) => a !== 'installed').join(' ');
    if (!sub || sub === 'help') {
      return { lines: [rows([row('usage: dnf ', s('list installed', 'accent'), ' | ', s('info <project>', 'accent'), ' | ', s('install <project>', 'accent'), ' | ', s('search <term>', 'accent'))])] };
    }
    if (sub === 'list') return listInstalled();
    if (sub === 'info') return info(target);
    if (sub === 'search') {
      const q = target.toLowerCase();
      const found = projects.filter((p) => !q || `${p.name} ${p.description} ${p.techStack.join(' ')}`.toLowerCase().includes(q));
      if (!found.length) return { lines: [text(`No matches found for: ${target}`, 'error')], status: 'error' };
      return { lines: [rows(found.map((p) => row(cmd(padEnd(projectSlug(p.name), 24), `dnf info ${projectSlug(p.name)}`, 'green'), dim(truncate(p.description, 80)))), { nowrap: true })] };
    }
    if (sub === 'install') {
      const project = findProject(target);
      if (!project) return { lines: [text(`Error: Unable to find a match: ${target || '(none)'}`, 'error')], status: 'error' };
      const slug = projectSlug(project.name);
      ctx.open(`project:${slug}`);
      return {
        lines: [rows([
          row(s('Package ', 'dim'), s(`${slug}-${version(project)}`, 'green'), s(' resolved.', 'dim')),
          row(s('Installing  ', 'dim'), s(slug, 'green', { bold: true }), dim(`  (${project.techStack.length} requires satisfied)`)),
          row(s('Complete! ', 'green', { bold: true }), `Opening ${project.name}…`),
        ])],
        status: 'success',
      };
    }
    if (sub === 'remove' || sub === 'erase') {
      return { lines: [text('Error: Not permitted. These packages are load-bearing.', 'error')], status: 'error' };
    }
    return { lines: [text(`No such command: ${sub}. Try "dnf list installed".`, 'error')], status: 'error' };
  },
};

