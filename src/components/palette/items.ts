import { profile } from '@/lib/profile';
import { projects } from '@/lib/projects';
import { desktopApps } from '@/lib/desktop-apps';

export type Group = 'Recent' | 'Apps' | 'Projects' | 'Links' | 'Actions';
export const groupOrder: Group[] = ['Recent', 'Apps', 'Projects', 'Links', 'Actions'];

export type Command =
  | { kind: 'app'; appType: string; title: string; payload?: unknown }
  | { kind: 'external'; url: string }
  | { kind: 'navigate'; url: string }
  | { kind: 'theme' };

export interface PaletteItem {
  id: string;
  group: Exclude<Group, 'Recent'>;
  label: string;
  hint: string;
  keywords?: string;
  /** Hidden from the empty-query list to keep it short. */
  secondary?: boolean;
  command: Command;
}

const portfolioTabs: { tab: string; label: string }[] = [
  { tab: 'overview', label: 'Profile' },
  { tab: 'work', label: 'Selected work' },
  { tab: 'focus', label: 'Toolbox' },
  { tab: 'background', label: 'Experience' },
  { tab: 'contact', label: 'Contact' },
];

export function buildItems(): PaletteItem[] {
  const items: PaletteItem[] = [];
  for (const app of desktopApps) {
    if (app.appType === 'portfolio') continue;
    items.push({ id: `app:${app.id}`, group: 'Apps', label: app.name, hint: 'Open app', command: { kind: 'app', appType: app.appType, title: app.title } });
  }
  items.push({ id: 'app:welcome', group: 'Apps', label: 'Welcome', hint: 'Open app', command: { kind: 'app', appType: 'welcome', title: 'Welcome' } });
  for (const { tab, label } of portfolioTabs) {
    items.push({
      id: `app:portfolio:${tab}`, group: 'Apps', label: tab === 'overview' ? 'Portfolio' : `Portfolio: ${label}`,
      hint: 'Open app', keywords: 'about me profile', secondary: tab !== 'overview' && tab !== 'work',
      command: { kind: 'app', appType: 'portfolio', title: 'Portfolio', payload: { initialTab: tab } },
    });
  }
  for (const p of projects) {
    items.push({
      id: `project:${p.name}`, group: 'Projects', label: p.name, hint: 'Show in Portfolio', keywords: `${p.techStack.join(' ')} ${p.category}`,
      command: { kind: 'app', appType: 'portfolio', title: 'Portfolio', payload: { initialTab: 'work' } },
    });
    if (p.githubUrl) {
      items.push({ id: `project:${p.name}:gh`, group: 'Projects', label: `${p.name} on GitHub`, hint: 'Open link', secondary: true, command: { kind: 'external', url: p.githubUrl } });
      items.push({
        id: `project:${p.name}:src`, group: 'Projects', label: `${p.name} source`, hint: 'Browse source', keywords: 'code browse', secondary: true,
        command: { kind: 'app', appType: 'code-editor', title: `${p.name} · Source`, payload: { githubUrl: p.githubUrl, projectName: p.name } },
      });
    }
  }
  items.push(
    { id: 'link:resume', group: 'Links', label: 'Resume (PDF)', hint: 'Open link', keywords: 'cv', command: { kind: 'external', url: profile.resumeUrl } },
    { id: 'link:github', group: 'Links', label: 'GitHub', hint: 'Open link', command: { kind: 'external', url: profile.githubUrl } },
    { id: 'link:linkedin', group: 'Links', label: 'LinkedIn', hint: 'Open link', command: { kind: 'external', url: profile.linkedinUrl } },
    { id: 'link:x', group: 'Links', label: 'X', hint: 'Open link', keywords: 'twitter', command: { kind: 'external', url: profile.xUrl } },
    { id: 'link:email', group: 'Links', label: 'Email', hint: profile.email, keywords: 'contact mail', command: { kind: 'external', url: `mailto:${profile.email}` } },
    { id: 'action:theme', group: 'Actions', label: 'Toggle theme', hint: 'Light / dark', keywords: 'dark light appearance', command: { kind: 'theme' } },
    { id: 'action:home', group: 'Actions', label: 'Go to homepage', hint: 'Go to /', keywords: 'home landing brand', command: { kind: 'navigate', url: '/' } },
    { id: 'action:work', group: 'Actions', label: 'Selected work (homepage)', hint: 'Go to /#work', keywords: 'case studies work page', command: { kind: 'navigate', url: '/#work' } },
    { id: 'action:boot', group: 'Actions', label: 'Replay boot sequence', hint: 'Go to /os?mode=os', keywords: 'restart reboot', command: { kind: 'navigate', url: '/os?mode=os' } },
  );
  return items;
}
