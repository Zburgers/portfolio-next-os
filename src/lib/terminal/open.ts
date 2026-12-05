import { profile } from '@/lib/profile';
import { findProject } from './fs';

type OpenWindow = (appType: string, title: string, payload?: unknown) => void;

/** Shared handler for the terminal's `open` / `dnf install` plumbing. */
export function openTarget(item: string, openWindow: OpenWindow) {
  if (item === 'projects' || item === 'work') {
    openWindow('portfolio', 'Selected work', { initialTab: 'work' });
    return;
  }
  if (item.startsWith('project:')) {
    const project = findProject(item.slice('project:'.length));
    const url = project?.liveUrl ?? project?.githubUrl;
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
    else openWindow('portfolio', 'Selected work', { initialTab: 'work' });
    return;
  }
  const urls: Record<string, string> = {
    blog: profile.blogUrl,
    resume: profile.resumeUrl,
    contact: `mailto:${profile.email}`,
    github: profile.githubUrl,
    linkedin: profile.linkedinUrl,
    x: profile.xUrl,
  };
  const url = urls[item];
  if (url) window.open(url, '_blank', 'noopener,noreferrer');
}
