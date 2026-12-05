import { profile } from '@/lib/profile';
import { projects, type Project } from '@/lib/projects';
import { bold, cmd, dim, link, plain, row, s, wrap } from './fmt';
import type { Row } from './types';

export const projectSlug = (name: string) => name.toLowerCase().replace(/\s+/g, '-');
export const projectSlugs = projects.map((project) => projectSlug(project.name));

export function findProject(query: string): Project | undefined {
  const q = query.trim().toLowerCase().replace(/\/+$/, '');
  if (!q) return undefined;
  return projects.find((p) => projectSlug(p.name) === q || p.name.toLowerCase() === q)
    ?? projects.find((p) => projectSlug(p.name).startsWith(q))
    ?? projects.find((p) => p.name.toLowerCase().includes(q));
}

export const profileFiles = ['about.md', 'experience.md', 'links.md', 'resume.pdf'];

/** Resolves user input against the cwd into a display path like "~/projects/x". */
export function resolvePath(input: string, cwd: string, username: string): string | undefined {
  if (!input || input === '~') return '~';
  let relative: string;
  if (input.startsWith('~/')) relative = input.slice(2);
  else if (input.startsWith('/')) {
    const home = `/home/${username}`;
    if (input === home || input === `${home}/`) return '~';
    if (!input.startsWith(`${home}/`)) return undefined;
    relative = input.slice(home.length + 1);
  } else {
    const current = cwd === '~' ? '' : cwd.slice(2);
    relative = [current, input].filter(Boolean).join('/');
  }
  const parts: string[] = [];
  for (const part of relative.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') parts.pop();
    else parts.push(part);
  }
  return parts.length ? `~/${parts.join('/')}` : '~';
}

/** "~/profile" is an alias of the home directory; fold it away for lookups. */
export function canon(path: string): string {
  if (path === '~/profile') return '~';
  return path.startsWith('~/profile/') ? `~/${path.slice(10)}` : path;
}

export interface FsEntry { name: string; isDir: boolean }

export function kindOf(path: string): 'dir' | 'file' | undefined {
  const p = canon(path);
  if (p === '~' || p === '~/projects') return 'dir';
  if (profileFiles.some((file) => p === `~/${file}`)) return 'file';
  const match = /^~\/projects\/([^/]+)(?:\/(README\.md))?$/.exec(p);
  if (match && projectSlugs.includes(match[1])) return match[2] ? 'file' : 'dir';
  return undefined;
}

export function readdir(path: string): FsEntry[] {
  const p = canon(path);
  if (p === '~') return [...profileFiles.map((name) => ({ name, isDir: false })), { name: 'projects', isDir: true }];
  if (p === '~/projects') return projectSlugs.map((name) => ({ name, isDir: true }));
  if (kindOf(p) === 'dir') return [{ name: 'README.md', isDir: false }];
  return [];
}

export const baseName = (path: string) => (path === '~' ? '~' : path.split('/').pop() ?? path);

/* ---------- file contents ---------- */

export function projectReadme(project: Project): Row[] {
  const out: Row[] = [
    row(bold(`# ${project.name}`, 'accent')),
    row(dim(project.category)),
    row(''),
    ...wrap(project.description, 86).map((line) => row(line)),
    row(''),
    row(bold('## Stack', 'accent')),
    row(...project.techStack.flatMap((tech, i) => [s(i ? '  ' : ''), s(tech, 'cyan')])),
    row(''),
    row(bold('## Links', 'accent')),
  ];
  if (project.githubUrl) out.push(row(s('GitHub  ', 'dim'), link(project.githubUrl, project.githubUrl)));
  if (project.liveUrl) out.push(row(s('Live    ', 'dim'), link(project.liveUrl, project.liveUrl)));
  if (!project.githubUrl && !project.liveUrl) out.push(row(dim('Private infrastructure; no public repository.')));
  const facts = [project.year && `Year ${project.year}`, project.status && `Status ${project.status}`].filter(Boolean);
  if (facts.length) out.push(row(''), row(dim(facts.join(' · '))));
  return out;
}

export function readFile(path: string): Row[] | undefined {
  const p = canon(path);
  if (p === '~/about.md') {
    return [
      row(bold(`# ${profile.name}`, 'accent')),
      row(s(profile.title, 'cyan')),
      row(dim(`${profile.location} · ${profile.education.institution}`)),
      row(''),
      ...wrap(profile.summary, 86).map((line) => row(line)),
      row(''),
      row(s('Focus  ', 'dim'), s(profile.focus.join('  ·  '), 'green')),
      row(s('Tools  ', 'dim'), s(profile.shell + ' · ' + profile.editor, 'fg')),
    ];
  }
  if (p === '~/experience.md') {
    return profile.experience.flatMap((role, i) => [
      row(bold(`## ${role.role}`, 'accent')),
      row(s(role.organization, 'cyan'), dim(`  ·  ${role.type}`)),
      row(dim(role.period)),
      ...wrap(role.summary, 86).map((line) => row(line)),
      ...(i < profile.experience.length - 1 ? [row('')] : []),
    ]);
  }
  if (p === '~/links.md') {
    return [
      row(s('GitHub    ', 'dim'), link(profile.githubUrl, profile.githubUrl)),
      row(s('LinkedIn  ', 'dim'), link(profile.linkedinUrl, profile.linkedinUrl)),
      row(s('X         ', 'dim'), link(profile.xUrl, profile.xUrl)),
      row(s('Email     ', 'dim'), link(profile.email, `mailto:${profile.email}`)),
      row(s('Blog      ', 'dim'), link(profile.blogUrl, profile.blogUrl)),
      row(s('Resume    ', 'dim'), cmd('open resume', 'open resume')),
    ];
  }
  const match = /^~\/projects\/([^/]+)\/README\.md$/.exec(p);
  if (match) {
    const project = findProject(match[1]);
    if (project && projectSlug(project.name) === match[1]) return projectReadme(project);
  }
  return undefined;
}

export const fileSize = (path: string): number | undefined => {
  const content = readFile(path);
  return content ? content.map(plain).join('\n').length + 1 : undefined;
};
