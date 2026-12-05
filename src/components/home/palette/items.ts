import { profile } from '@/lib/profile';
import { projects } from '@/lib/projects';

export type NxGroup = 'Go to' | 'Projects' | 'Links' | 'Actions';
export const nxGroupOrder: NxGroup[] = ['Go to', 'Projects', 'Links', 'Actions'];

export type NxCommand =
  | { kind: 'scroll'; id: string }
  | { kind: 'external'; url: string }
  | { kind: 'navigate'; url: string }
  | { kind: 'copy'; text: string }
  | { kind: 'theme' };

export interface NxItem {
  id: string;
  group: NxGroup;
  label: string;
  hint: string;
  keywords?: string;
  command: NxCommand;
}

const sections: [string, string, string][] = [
  ['top', 'Top', 'intro hero home'],
  ['about', 'About', 'manifesto bio'],
  ['work', 'Work', 'projects selected'],
  ['experience', 'Experience', 'jobs career'],
  ['open-source', 'Open source', 'upstream pull requests'],
  ['signal', 'Signal', 'github live activity'],
  ['terminal', 'Terminal', 'shell'],
  ['contact', 'Contact', 'email hire'],
];

export function buildNxItems(): NxItem[] {
  const items: NxItem[] = sections.map(([id, label, keywords]) => ({
    id: `go:${id}`, group: 'Go to', label, hint: `#${id}`, keywords, command: { kind: 'scroll', id },
  }));
  for (const p of projects) {
    const url = p.liveUrl ?? p.githubUrl;
    if (!url) continue;
    items.push({ id: `project:${p.name}`, group: 'Projects', label: p.name, hint: p.category, keywords: p.techStack.join(' '), command: { kind: 'external', url } });
  }
  items.push(
    { id: 'link:github', group: 'Links', label: 'GitHub', hint: 'github.com', command: { kind: 'external', url: profile.githubUrl } },
    { id: 'link:linkedin', group: 'Links', label: 'LinkedIn', hint: 'linkedin.com', command: { kind: 'external', url: profile.linkedinUrl } },
    { id: 'link:x', group: 'Links', label: 'X', hint: 'x.com', keywords: 'twitter', command: { kind: 'external', url: profile.xUrl } },
    { id: 'link:blog', group: 'Links', label: 'Blog', hint: new URL(profile.blogUrl).host, keywords: 'writing', command: { kind: 'external', url: profile.blogUrl } },
    { id: 'link:resume', group: 'Links', label: 'Résumé', hint: '/resume', keywords: 'resume cv', command: { kind: 'navigate', url: '/resume' } },
    { id: 'link:resume-pdf', group: 'Links', label: 'Résumé PDF', hint: '/resume.pdf', keywords: 'resume cv download', command: { kind: 'external', url: '/resume.pdf' } },
    { id: 'action:theme', group: 'Actions', label: 'Toggle night run', hint: '', keywords: 'dark light theme paper night mode', command: { kind: 'theme' } },
    { id: 'action:email', group: 'Actions', label: 'Copy email', hint: profile.email, keywords: 'contact mail clipboard', command: { kind: 'copy', text: profile.email } },
    { id: 'action:startx', group: 'Actions', label: 'startx', hint: 'boot the desktop OS', keywords: 'boot desktop os easter egg', command: { kind: 'navigate', url: '/os?mode=os' } },
    { id: 'action:desktop', group: 'Actions', label: 'Open desktop', hint: '/os', keywords: 'os windows', command: { kind: 'navigate', url: '/os' } },
  );
  return items;
}
