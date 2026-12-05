'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowUpRight, FileText, Github, Linkedin, Mail, Sparkles } from 'lucide-react';
import { useDesktop } from '@/context/DesktopContext';
import { useSystemBoot } from '@/context/SystemBootContext';
import ReactiveTux from '@/components/Agents/ReactiveTux';
import TerminalOutput from '@/components/Terminal/TerminalOutput';
import TerminalPromptLine from '@/components/Terminal/TerminalInput';
import { useTerminal } from '@/hooks/useTerminal';
import { profile } from '@/lib/profile';
import { openTarget } from '@/lib/terminal/open';

const shortcuts = ['help', 'neofetch', 'projects', 'cat experience.md', 'open resume'];

export default function WelcomeBootstrapper() {
  const { openWindow } = useDesktop();
  const { skipWelcome, setSkipWelcome } = useSystemBoot();
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>();
  const tuxRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const greeted = useRef(false);

  const handleOpen = useCallback((item: string) => openTarget(item, openWindow), [openWindow]);

  const terminal = useTerminal({
    initialDirectory: '~/profile',
    onOpen: handleOpen,
  });
  const { executeCommand } = terminal;

  // First open: a compact neofetch so the shell never starts empty.
  useEffect(() => {
    if (greeted.current) return;
    greeted.current = true;
    executeCommand('neofetch --short', { silent: true });
  }, [executeCommand]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [terminal.lines, terminal.secretLabel]);

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const bounds = tuxRef.current?.getBoundingClientRect();
    if (!bounds) return;
    setMousePos({ x: event.clientX - bounds.left, y: event.clientY - bounds.top });
  };

  const runShortcut = (command: string) => {
    executeCommand(command);
    terminal.setCurrentInput('');
    inputRef.current?.focus({ preventScroll: true });
  };

  return (
    <main
      className="welcome-shell tm-root"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setMousePos(undefined)}
    >
      <section className="welcome-console" aria-label="Terminal">
        <header className="welcome-terminal-bar">
          <div className="welcome-terminal-lights" aria-hidden="true"><i /><i /><i /></div>
          <span>nakshatra@next-os <b>:</b> ~/profile</span>
        </header>

        <div className="welcome-console-body">
          <div className="welcome-main">
            <p className="welcome-eyebrow"><span className="welcome-prompt-mark">~/</span> SYSTEMS ENGINEERING <span>·</span> DELHI NCR</p>
            <h1>Build the parts{' '}<br />that <em>keep working.</em></h1>
            <p className="welcome-summary">{profile.summary}</p>
            <div className="welcome-current-role">
              <span className="welcome-live-dot" aria-hidden="true" />
              <div><span>NOW</span><strong>{profile.experience[0].role}</strong><small>{profile.experience[0].organization} · {profile.experience[0].period}</small></div>
            </div>

            <div className="welcome-term">
              <div
                ref={scrollRef}
                className="welcome-term-scroll"
                onClick={(event) => {
                  if (!(event.target as HTMLElement).closest('a, button') && !window.getSelection()?.toString()) {
                    inputRef.current?.focus({ preventScroll: true });
                  }
                }}
              >
                <div className="welcome-terminal-output" aria-live="polite" aria-label="Terminal output">
                  <TerminalOutput lines={terminal.lines} autoScroll={false} onCommand={runShortcut} />
                </div>
                <TerminalPromptLine
                  prompt={terminal.promptInfo}
                  value={terminal.currentInput}
                  onChange={terminal.setCurrentInput}
                  onKeyDown={terminal.handleKeyDown}
                  onSubmit={terminal.submit}
                  suggestion={terminal.getSuggestion(terminal.currentInput)}
                  secretLabel={terminal.secretLabel}
                  ariaLabel="Enter a profile terminal command"
                  id="profile-command"
                  inputRef={inputRef}
                  disabled={terminal.isTyping}
                />
              </div>
            </div>

            <div className="welcome-shortcuts" aria-label="Terminal shortcuts">
              {shortcuts.map((command) => (
                <button key={command} type="button" onClick={() => runShortcut(command)}>{command}</button>
              ))}
            </div>
          </div>

          <aside className="welcome-sidecar">
            <div className="welcome-tux-stage">
              <div className="welcome-tux-orbit" aria-hidden="true" />
              <div ref={tuxRef} className="welcome-tux" role="img" aria-label="Tux, interactive terminal companion">
                <ReactiveTux mode={terminal.status} mousePos={mousePos} size={148} />
              </div>
              <span className={`welcome-tux-status is-${terminal.status}`}><i /> {terminal.status === 'idle' ? 'READY TO EXPLORE' : terminal.status.toUpperCase()}</span>
              <Sparkles className="welcome-tux-sparkle" size={17} aria-hidden="true" />
            </div>

            <div className="welcome-sidecar-profile">
              <img className="welcome-avatar" src={profile.avatarUrl} alt="" />
              <div><strong>{profile.name}</strong><span>{profile.title}</span></div>
            </div>

            <nav className="welcome-links" aria-label="Profile links">
              <a href={profile.githubUrl} target="_blank" rel="noreferrer"><Github size={15} aria-hidden="true" /> GitHub <ArrowUpRight size={13} aria-hidden="true" /></a>
              <a href={profile.linkedinUrl} target="_blank" rel="noreferrer"><Linkedin size={15} aria-hidden="true" /> LinkedIn <ArrowUpRight size={13} aria-hidden="true" /></a>
              <a href={`mailto:${profile.email}`}><Mail size={15} aria-hidden="true" /> Email <ArrowUpRight size={13} aria-hidden="true" /></a>
            </nav>

            <a className="welcome-resume-link" href={profile.resumeUrl} target="_blank" rel="noreferrer">
              <FileText size={15} aria-hidden="true" /> Résumé <span>PDF</span><ArrowUpRight size={13} aria-hidden="true" />
            </a>
            <label className="welcome-preference">
              <input type="checkbox" checked={skipWelcome} onChange={(event) => setSkipWelcome(event.target.checked)} />
              Skip this window next time
            </label>
          </aside>
        </div>
      </section>
    </main>
  );
}
