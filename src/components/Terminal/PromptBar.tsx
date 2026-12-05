import type { PromptInfo } from '@/lib/terminal/types';

/** Powerline-style prompt: user@host / cwd / git branch, drawn with CSS chevrons. */
export default function PromptBar({ info }: { info: PromptInfo }) {
  return (
    <span className="tm-prompt" aria-hidden="true">
      <span className="tm-pl tm-pl-user">{info.user}<i>@</i>{info.host}</span>
      <span className="tm-pl tm-pl-cwd">{info.cwd}</span>
      <span className="tm-pl tm-pl-git">
        <svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="4.5" cy="3.5" r="1.7" /><circle cx="4.5" cy="12.5" r="1.7" /><circle cx="11.5" cy="5.5" r="1.7" />
          <path d="M4.5 5.2v5.6M11.5 7.2c0 2.6-3.2 2.2-6.2 4.1" />
        </svg>
        {info.branch}
      </span>
      <span className="tm-pl-arrow">❯</span>
    </span>
  );
}
