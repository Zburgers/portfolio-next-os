'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import { useTerminal } from '@/hooks/useTerminal';
import TerminalOutput from '@/components/Terminal/TerminalOutput';
import TerminalPromptLine from '@/components/Terminal/TerminalInput';
import { useDesktop } from '@/context/DesktopContext';
import { cmd, dim, plain, row, s } from '@/lib/terminal/fmt';
import { openTarget } from '@/lib/terminal/open';

export default function Terminal() {
  const { openWindow, closeWindow, windows } = useDesktop();
  const windowsRef = useRef(windows);
  windowsRef.current = windows;

  const handleOpen = useCallback((item: string) => openTarget(item, openWindow), [openWindow]);
  const handleExit = useCallback(() => {
    const own = [...windowsRef.current].reverse().find((window) => window.type === 'terminal');
    if (own) closeWindow(own.id);
  }, [closeWindow]);

  const terminal = useTerminal({ onOpen: handleOpen, onExit: handleExit });
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const greeted = useRef(false);

  // Message of the day: a compact neofetch and a one-line hint.
  const { executeCommand, print } = terminal;
  useEffect(() => {
    if (greeted.current) return;
    greeted.current = true;
    executeCommand('neofetch --short', { silent: true });
    const hint = row(
      dim('Type '), cmd('help'), dim(' · '), s('Tab', 'yellow'), dim(' completes · try '),
      cmd('git log'), dim(', '), cmd('dnf info crip-wallet'), dim(', '), cmd('htop'), dim(' or '), cmd('theme catppuccin'),
    );
    print([{ type: 'output', content: plain(hint), block: { kind: 'rows', rows: [hint] } }]);
  }, [executeCommand, print]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [terminal.lines, terminal.secretLabel]);

  const runClicked = (command: string) => {
    terminal.executeCommand(command);
    inputRef.current?.focus();
  };

  return (
    <div className="tm-root tm-app" data-status={terminal.status}>
      <div ref={scrollRef} className="tm-scroll" onClick={(event) => {
        if (!(event.target as HTMLElement).closest('a, button') && !window.getSelection()?.toString()) inputRef.current?.focus();
      }}>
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
          autoFocus
        />
      </div>
    </div>
  );
}
