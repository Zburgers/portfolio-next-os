'use client';

/* Chapter 06: the embedded shell. Same registry, commands and hook as the /os terminal,
   pinned to the brand palette. It never takes focus or scroll on its own. */
import { useCallback, useEffect, useRef } from 'react';
import { SectionHead } from './ui/SectionHead';
import TerminalOutput from '@/components/Terminal/TerminalOutput';
import TerminalPromptLine from '@/components/Terminal/TerminalInput';
import { useTerminal } from '@/hooks/useTerminal';
import { profile } from '@/lib/profile';
import { findProject } from '@/lib/terminal/fs';

const CHIPS = ['neofetch', 'whoami', 'projects', 'git log', 'contact', 'blog', 'startx'];

function openFromHome(item: string) {
  const external = (url: string) => window.open(url, '_blank', 'noopener,noreferrer');
  if (item === 'startx') {
    window.location.href = '/os?mode=os';
    return;
  }
  if (item === 'projects' || item === 'work') {
    window.location.href = '/#work';
    return;
  }
  if (item.startsWith('project:')) {
    const project = findProject(item.slice('project:'.length));
    const url = project?.liveUrl ?? project?.githubUrl;
    if (url) external(url);
    else window.location.href = '/#work';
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
  if (!url) return;
  if (url.startsWith('mailto:')) window.location.href = url;
  else external(url);
}

export default function HomeTerminal() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const greeted = useRef(false);

  const handleOpen = useCallback((item: string) => openFromHome(item), []);
  const terminal = useTerminal({ variant: 'brand', hostname: 'builtbynaki', onOpen: handleOpen });
  const terminalRef = useRef(terminal);
  terminalRef.current = terminal;

  // First time the chapter is on screen: type and run neofetch. No focus, no scroll.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || greeted.current) return;
      greeted.current = true;
      io.disconnect();
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) terminalRef.current.executeCommand('neofetch');
      else terminalRef.current.simulateTyping('neofetch');
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Keep the newest output in view inside the box only (never moves the page).
  // Long output starts at its command line so it reads top-down; short output pins to the prompt.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const echoes = el.querySelectorAll<HTMLElement>('.tm-line-input');
    const last = echoes[echoes.length - 1];
    if (last && el.scrollHeight - last.offsetTop > el.clientHeight) el.scrollTop = Math.max(0, last.offsetTop - 8);
    else el.scrollTop = el.scrollHeight;
  }, [terminal.lines, terminal.secretLabel]);

  // Typing always brings the prompt back into view.
  useEffect(() => {
    const el = scrollRef.current;
    if (el && terminal.currentInput) el.scrollTop = el.scrollHeight;
  }, [terminal.currentInput]);

  const focusInput = () => requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));

  const runChip = (command: string) => {
    if (terminal.isTyping) return;
    terminal.simulateTyping(command, focusInput);
  };

  const runClicked = (command: string) => {
    terminal.executeCommand(command);
    focusInput();
  };

  return (
    <section id="terminal" ref={sectionRef} className="nx-section" aria-labelledby="terminal-title">
      <div className="nx-wrap">
        <SectionHead
          label="Terminal"
          title={<>Skip the menus. <em>Ask the shell.</em></>}
          kicker="A real shell over the same data as this page: projects, experience, upstream work. Type a command or tap one below."
          titleId="terminal-title"
        />

        <div className="hterm">
          <div className="hterm-win">
            <div className="hterm-bar">
              <span className="hterm-tty" aria-hidden="true">TTY 1</span>
              <span className="hterm-title">nakshatra@builtbynaki: ~</span>
              <span className="hterm-live nx-label"><i className="nx-live" aria-hidden="true" />zsh</span>
            </div>
            <div className="tm-root tm-brand hterm-body" data-status={terminal.status}>
              <div
                ref={scrollRef}
                className="hterm-scroll"
                data-lenis-prevent
                tabIndex={0}
                aria-label="Terminal, scrollable"
                onClick={(event) => {
                  if (!(event.target as HTMLElement).closest('a, button') && !window.getSelection()?.toString()) {
                    inputRef.current?.focus({ preventScroll: true });
                  }
                }}
              >
                <div role="log" aria-live="polite" aria-label="Terminal output">
                  <TerminalOutput lines={terminal.lines} autoScroll={false} onCommand={runClicked} />
                </div>
                <TerminalPromptLine
                  prompt={terminal.promptInfo}
                  value={terminal.currentInput}
                  onChange={terminal.setCurrentInput}
                  onKeyDown={terminal.handleKeyDown}
                  onSubmit={terminal.submit}
                  suggestion={terminal.getSuggestion(terminal.currentInput)}
                  secretLabel={terminal.secretLabel}
                  ariaLabel="Enter a terminal command"
                  inputRef={inputRef}
                  disabled={terminal.isTyping}
                />
              </div>
            </div>
          </div>

          <div className="hterm-chips" role="group" aria-label="Suggested commands">
            <span className="nx-label hterm-chips__label">Try</span>
            {CHIPS.map((command) => (
              <button key={command} type="button" className="nx-chip hterm-chip" onClick={() => runChip(command)}>
                {command}
              </button>
            ))}
          </div>
          <p className="hterm-hint nx-label">
            <span className="nx-kbd">Tab</span> completes <span className="hterm-hint__sep" aria-hidden="true">·</span>
            <span className="nx-kbd">↑</span> history <span className="hterm-hint__sep" aria-hidden="true">·</span>
            <code>help</code> lists everything
          </p>
        </div>
      </div>
    </section>
  );
}
