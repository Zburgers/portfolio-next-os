import { profile } from '@/lib/profile';
import { projects } from '@/lib/projects';
import { cmd, dim, link, padEnd, row, rows, s, truncate, wrap, bold } from '../fmt';
import { projectSlug } from '../fs';
import type { CommandDef, Row } from '../types';

const section = (title: string): Row => [bold(title.toUpperCase(), 'accent')];

export const stats: CommandDef = {
  name: 'stats',
  group: 'Profile',
  summary: 'Public numbers, checked against GitHub',
  run(ctx) {
    const out: Row[] = [section('GitHub in numbers'), row('')];
    for (const stat of profile.stats) out.push(row(s(padEnd(stat.value, 9), 'accent', { bold: true }), s(stat.label, 'fg')));
    if (ctx.activity?.repos.length) {
      out.push(row(''), row(dim(`live: ${ctx.activity.repos.length} recently pushed public repos, latest ${ctx.activity.repos[0].name}`)));
    }
    return { lines: [rows(out)] };
  },
};

export const now: CommandDef = {
  name: 'now',
  group: 'Profile',
  summary: 'What I am working on right now',
  run() {
    return { lines: [rows([section('Now'), row(''), ...profile.now.map((line) => row(s('▸ ', 'accent'), line))])] };
  },
};

export const upstream: CommandDef = {
  name: 'upstream',
  aliases: ['prs'],
  group: 'Profile',
  summary: 'Merged pull requests into other projects',
  run() {
    const out: Row[] = [section('Merged upstream pull requests'), row('')];
    for (const pr of profile.upstream) {
      out.push(row(
        s(padEnd(`#${pr.number}`, 6), 'yellow'),
        s(padEnd(pr.repo, 24), 'cyan'),
        s(pr.merged + '  ', 'dim'),
        link(truncate(pr.title, 78), pr.url, 'fg'),
      ));
    }
    out.push(row(''), row(dim(`${profile.stats[1].value} merged upstream PRs in total; the most recent ${profile.upstream.length} are listed.`)));
    return { lines: [rows(out, { nowrap: true })] };
  },
};

export const certs: CommandDef = {
  name: 'certs',
  aliases: ['certifications'],
  group: 'Profile',
  summary: 'Certifications and coursework',
  run() {
    const out: Row[] = [section('Certifications'), row('')];
    for (const cert of profile.certifications) {
      out.push(row(s(padEnd(cert.date, 10), 'dim'), s(cert.name, 'fg', { bold: true }), dim(`  ·  ${cert.issuer}`)));
    }
    return { lines: [rows(out, { nowrap: true })] };
  },
};

export const contact: CommandDef = {
  name: 'contact',
  aliases: ['socials'],
  group: 'Profile',
  summary: 'Email and social links',
  run() {
    return {
      lines: [rows([
        section('Contact'), row(''),
        row(s(padEnd('Email', 10), 'dim'), link(profile.email, `mailto:${profile.email}`, 'green')),
        row(s(padEnd('GitHub', 10), 'dim'), link(profile.githubUrl, profile.githubUrl)),
        row(s(padEnd('LinkedIn', 10), 'dim'), link(profile.linkedinUrl, profile.linkedinUrl)),
        row(s(padEnd('X', 10), 'dim'), link(profile.xUrl, profile.xUrl)),
        row(s(padEnd('Blog', 10), 'dim'), link(profile.blogUrl, profile.blogUrl)),
        row(s(padEnd('Resume', 10), 'dim'), cmd('open resume')),
      ])],
    };
  },
};

export const projectsCmd: CommandDef = {
  name: 'projects',
  group: 'Profile',
  summary: 'Every project with stack and links',
  run() {
    const out: Row[] = [];
    for (const project of projects) {
      const slug = projectSlug(project.name);
      out.push(row(cmd(project.name, `dnf info ${slug}`, 'green'), dim(`  ${project.category}`)));
      for (const line of wrap(project.description, 92)) out.push(row('  ', line));
      out.push(row('  ', ...project.techStack.flatMap((tech, i) => [s(i ? ' · ' : '', 'dim'), s(tech, 'cyan')])));
      const links = [
        ...(project.githubUrl ? [link('github', project.githubUrl, 'blue')] : []),
        ...(project.liveUrl ? [link('live', project.liveUrl, 'blue')] : []),
      ];
      if (links.length) out.push(row('  ', ...links.flatMap((l, i) => [s(i ? '  ' : ''), l])));
      out.push(row(''));
    }
    return { lines: [rows(out)] };
  },
};

export const whoami: CommandDef = {
  name: 'whoami',
  group: 'Profile',
  summary: 'Who you are talking to',
  run(ctx) {
    return { lines: [rows([row(s(ctx.user, 'accent', { bold: true }), dim(`  ${profile.title} · ${profile.location}`))])] };
  },
};

export const blog: CommandDef = {
  name: 'blog',
  group: 'Profile',
  summary: 'Writing: engineering notes and build logs',
  run(ctx) {
    ctx.open('blog');
    return {
      lines: [rows([
        section('Blog'), row(''),
        row(s('→ ', 'accent'), link(profile.blogUrl, profile.blogUrl, 'accent')),
        row(dim('Opening in a new tab. Pop-up blocked? Click the link.')),
      ])],
      status: 'success',
    };
  },
};

export const skills: CommandDef = {
  name: 'skills',
  aliases: ['stack'],
  group: 'Profile',
  summary: 'Skills, grouped as on the résumé',
  run() {
    const out: Row[] = [section('Skills'), row('')];
    for (const group of profile.skills) {
      out.push(row(s(group.group, 'accent', { bold: true })));
      for (const line of wrap(group.items.join(' · '), 88)) out.push(row('  ', line));
      out.push(row(''));
    }
    return { lines: [rows(out)] };
  },
};
