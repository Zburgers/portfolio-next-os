'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useActivity } from '@/hooks/useActivity';
import { dim, plain, row, rows, s, cmd, text } from '@/lib/terminal/fmt';
import { closestCommand, completeLine, findCommand } from '@/lib/terminal/registry';
import { DEFAULT_THEME, applyTheme, readStoredTheme } from '@/lib/terminal/themes';
import type {
  CommandContext, CommandResult, LineSpec, PromptInfo, TerminalLine, TerminalStatus,
} from '@/lib/terminal/types';

export type { TerminalLine, TerminalStatus, Segment, Row, RichBlock } from '@/lib/terminal/types';

export { commandNames as listCommandNames } from '@/lib/terminal/registry';
export const AVAILABLE_COMMANDS = [
  'help', 'neofetch', 'git', 'dnf', 'htop', 'stats', 'now', 'upstream', 'certs', 'contact', 'projects',
  'ls', 'cd', 'pwd', 'tree', 'cat', 'open', 'theme', 'tuxsay', 'matrix', 'sudo', 'man', 'history', 'clear', 'exit',
];

const maxTerminalLines = 400;
const maxHistoryEntries = 100;
const secretDelayMs = 260;

function tokenizeCommand(input: string): string[] {
  const tokens: string[] = [];
  const matcher = /"((?:\\.|[^"\\])*)"|'([^']*)'|(\S+)/g;
  let match: RegExpExecArray | null;
  while ((match = matcher.exec(input))) {
    tokens.push(match[1] !== undefined ? match[1].replace(/\\(["\\])/g, '$1') : match[2] ?? match[3]);
  }
  return tokens;
}

export interface TerminalConfig {
  username?: string;
  hostname?: string;
  initialDirectory?: string;
  welcomeLines?: TerminalLine[];
  readOnly?: boolean;
  /** 'brand' pins the homepage palette: no global theme read/write. */
  variant?: 'os' | 'brand';
  onOpen?: (item: string) => void;
  onExit?: () => void;
}

interface SecretRequest {
  label: string;
  onSubmit: () => CommandResult | void;
}

export interface UseTerminalReturn {
  lines: TerminalLine[];
  currentInput: string;
  commandHistory: string[];
  historyIndex: number;
  currentDirectory: string;
  status: TerminalStatus;
  isTyping: boolean;
  username: string;
  hostname: string;
  branch: string;
  promptInfo: PromptInfo;
  /** Non-null while a masked prompt (sudo) is waiting for input. */
  secretLabel: string | null;
  theme: string;
  executeCommand: (command: string, options?: { silent?: boolean }) => void;
  /** Appends pre-built lines without running a command. */
  print: (specs: LineSpec[]) => void;
  submit: () => void;
  simulateTyping: (command: string, onComplete?: () => void) => void;
  setCurrentInput: (input: string) => void;
  setHistoryIndex: (index: number) => void;
  clearTerminal: () => void;
  addLine: (type: TerminalLine['type'], content: string) => void;
  addLines: (type: TerminalLine['type'], contents: string[]) => void;
  navigateHistory: (direction: 'up' | 'down') => void;
  getCompletions: (input: string) => string[];
  getSuggestion: (input: string) => string;
  complete: () => void;
  handleKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  getPrompt: () => string;
}

export function useTerminal(config: TerminalConfig = {}): UseTerminalReturn {
  const {
    username = 'nakshatra',
    hostname = 'next-os',
    initialDirectory = '~',
    welcomeLines,
    readOnly = false,
    variant = 'os',
    onOpen,
    onExit,
  } = config;
  const branch = 'main';

  const { data: activity, loading: activityLoading } = useActivity();
  const activityRef = useRef({ activity, activityLoading });
  activityRef.current = { activity, activityLoading };

  const idRef = useRef(0);
  const stamp = useCallback((spec: LineSpec): TerminalLine => ({ ...spec, id: idRef.current++, timestamp: new Date() }), []);

  const [lines, setLines] = useState<TerminalLine[]>(() => (welcomeLines ?? []).map((line) => ({ ...line, id: idRef.current++ })));
  const [currentInput, setCurrentInput] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [currentDirectory, setCurrentDirectory] = useState(initialDirectory);
  const [status, setStatus] = useState<TerminalStatus>('idle');
  const [isTyping, setIsTyping] = useState(false);
  const [theme, setThemeState] = useState(DEFAULT_THEME);
  const [secret, setSecret] = useState<SecretRequest | null>(null);

  const historyRef = useRef<string[]>([]);
  const cwdRef = useRef(initialDirectory);
  const secretRef = useRef<SecretRequest | null>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const statusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const secretTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const historyDraft = useRef('');
  const callbacks = useRef({ onOpen, onExit });
  callbacks.current = { onOpen, onExit };

  useEffect(() => {
    if (variant === 'os') {
      const stored = readStoredTheme();
      applyTheme(stored, false);
      setThemeState(stored);
    } else setThemeState('brand');
    return () => {
      if (typingTimer.current) clearTimeout(typingTimer.current);
      if (statusTimer.current) clearTimeout(statusTimer.current);
      if (secretTimer.current) clearTimeout(secretTimer.current);
    };
  }, []);

  const push = useCallback((specs: LineSpec[]) => {
    if (!specs.length) return;
    setLines((previous) => [...previous, ...specs.map(stamp)].slice(-maxTerminalLines));
  }, [stamp]);

  const addLine = useCallback((type: TerminalLine['type'], content: string) => push([{ type, content }]), [push]);
  const addLines = useCallback((type: TerminalLine['type'], contents: string[]) => push(contents.map((content) => ({ type, content }))), [push]);

  const clearTerminal = useCallback(() => {
    setLines([]);
    setStatus('idle');
  }, []);

  const finish = useCallback((nextStatus: TerminalStatus = 'success') => {
    if (statusTimer.current) clearTimeout(statusTimer.current);
    setStatus('processing');
    statusTimer.current = setTimeout(() => {
      setStatus(nextStatus);
      statusTimer.current = setTimeout(() => setStatus('idle'), nextStatus === 'panic' ? 1800 : 1400);
    }, 70);
  }, []);

  const changeDirectory = useCallback((path: string) => {
    cwdRef.current = path;
    setCurrentDirectory(path);
  }, []);

  const setTheme = useCallback((name: string) => {
    const applied = applyTheme(name);
    setThemeState(applied.id);
  }, []);

  const apply = useCallback((result: CommandResult | void) => {
    if (result?.lines) push(result.lines);
    finish(result?.status ?? 'success');
  }, [finish, push]);

  const executeCommand = useCallback((command: string, options: { silent?: boolean } = {}) => {
    // A masked prompt is waiting: this submission is the "password".
    if (secretRef.current) {
      const request = secretRef.current;
      secretRef.current = null;
      setSecret(null);
      push([{ type: 'input', content: request.label, segments: [{ text: `${request.label} `, tone: 'dim' }] }]);
      setStatus('processing');
      if (secretTimer.current) clearTimeout(secretTimer.current);
      secretTimer.current = setTimeout(() => {
        const result = request.onSubmit();
        if (result?.lines) push(result.lines);
        if (statusTimer.current) clearTimeout(statusTimer.current);
        setStatus(result?.status ?? 'success');
        statusTimer.current = setTimeout(() => setStatus('idle'), 1800);
      }, secretDelayMs);
      return;
    }

    const trimmed = command.trim();
    if (!trimmed) return;

    if (!options.silent) {
      historyRef.current = [...historyRef.current, trimmed].slice(-maxHistoryEntries);
      setCommandHistory(historyRef.current);
      setHistoryIndex(-1);
      push([{
        type: 'input',
        content: `${username}@${hostname}:${cwdRef.current}$ ${trimmed}`,
        command: trimmed,
        prompt: { user: username, host: hostname, cwd: cwdRef.current, branch },
      }]);
    }

    if (readOnly) {
      push([{ type: 'error', content: 'Terminal is read-only.' }]);
      finish('error');
      return;
    }

    if (/[|;&<>`]/.test(trimmed) || trimmed.includes('$(')) {
      push([{ type: 'error', content: 'Pipes, redirects and chaining are not supported in this shell.' }]);
      finish('error');
      return;
    }

    const [commandName = '', ...args] = tokenizeCommand(trimmed);
    const definition = findCommand(commandName);

    if (!definition) {
      const guess = closestCommand(commandName);
      const specs: LineSpec[] = [{ type: 'error', content: `zsh: command not found: ${commandName}` }];
      if (guess) {
        const hint = row(s('did you mean ', 'dim'), cmd(guess), s('?', 'dim'));
        specs.push({ type: 'output', content: plain(hint), block: { kind: 'rows', rows: [hint] } });
      } else {
        const hint = row(dim('type '), cmd('help'), dim(' for commands'));
        specs.push({ type: 'output', content: plain(hint), block: { kind: 'rows', rows: [hint] } });
      }
      push(specs);
      finish('error');
      return;
    }

    const context: CommandContext = {
      variant,
      args,
      raw: trimmed,
      cwd: cwdRef.current,
      user: username,
      host: hostname,
      history: historyRef.current,
      activity: activityRef.current.activity,
      activityLoading: activityRef.current.activityLoading,
      setCwd: changeDirectory,
      clear: clearTerminal,
      open: (item) => callbacks.current.onOpen?.(item),
      exit: () => {
        if (callbacks.current.onExit) callbacks.current.onExit();
        else push([text('logout'), rows([row(dim('This is the profile shell; it stays open. Close the window with the title bar if you must.'))])]);
      },
      setTheme,
      currentTheme: theme,
      askSecret: (label, onSubmit) => {
        const request = { label, onSubmit };
        secretRef.current = request;
        setSecret(request);
      },
    };

    let result: CommandResult | void;
    try {
      result = definition.run(context);
    } catch (failure) {
      push([{ type: 'error', content: `${definition.name}: ${failure instanceof Error ? failure.message : 'unexpected error'}` }]);
      finish('error');
      return;
    }
    if (secretRef.current) {
      setStatus('processing');
      return;
    }
    apply(result);
  }, [apply, changeDirectory, clearTerminal, finish, hostname, push, readOnly, setTheme, theme, username, variant]);

  const submit = useCallback(() => {
    executeCommand(currentInput);
    setCurrentInput('');
    setHistoryIndex(-1);
  }, [currentInput, executeCommand]);

  const simulateTyping = useCallback((command: string, onComplete?: () => void) => {
    if (isTyping) return;
    setIsTyping(true);
    setStatus('processing');
    let index = 0;
    const typeNext = () => {
      if (index <= command.length) {
        setCurrentInput(command.slice(0, index++));
        typingTimer.current = setTimeout(typeNext, 28);
      } else {
        typingTimer.current = setTimeout(() => {
          executeCommand(command);
          setCurrentInput('');
          setIsTyping(false);
          onComplete?.();
        }, 100);
      }
    };
    typeNext();
  }, [executeCommand, isTyping]);

  const navigateHistory = useCallback((direction: 'up' | 'down') => {
    const history = historyRef.current;
    if (!history.length) return;
    if (direction === 'up' && historyIndex < history.length - 1) {
      if (historyIndex === -1) historyDraft.current = currentInput;
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setCurrentInput(history[history.length - 1 - nextIndex]);
    } else if (direction === 'down' && historyIndex >= 0) {
      const nextIndex = historyIndex - 1;
      setHistoryIndex(nextIndex);
      setCurrentInput(nextIndex < 0 ? historyDraft.current : history[history.length - 1 - nextIndex]);
    }
  }, [currentInput, historyIndex]);

  const getCompletions = useCallback((input: string): string[] => completeLine(input, cwdRef.current, username), [username]);

  const getSuggestion = useCallback((input: string): string => {
    if (!input || secretRef.current) return '';
    const history = historyRef.current;
    for (let i = history.length - 1; i >= 0; i -= 1) {
      if (history[i].startsWith(input) && history[i].length > input.length) return history[i].slice(input.length);
    }
    if (!input.includes(' ')) {
      const match = completeLine(input, cwdRef.current, username).find((candidate) => candidate.length > input.length);
      if (match) return match.slice(input.length);
    }
    return '';
  }, [username]);

  const complete = useCallback(() => {
    const candidates = completeLine(currentInput, cwdRef.current, username);
    if (!candidates.length) return;
    if (candidates.length === 1) {
      const only = candidates[0];
      setCurrentInput(only.endsWith('/') ? only : `${only} `);
      return;
    }
    let prefix = candidates[0];
    for (const candidate of candidates) {
      while (!candidate.toLowerCase().startsWith(prefix.toLowerCase())) prefix = prefix.slice(0, -1);
    }
    if (prefix.length > currentInput.length) {
      setCurrentInput(prefix);
      return;
    }
    const names = candidates.map((candidate) => candidate.slice(candidate.lastIndexOf(' ') + 1));
    const list = row(...names.flatMap((name, i) => [s(i ? '   ' : ''), s(name, name.endsWith('/') ? 'blue' : 'fg', { bold: name.endsWith('/') })]));
    push([{ type: 'output', content: names.join('  '), block: { kind: 'rows', rows: [list] } }]);
  }, [currentInput, push, username]);

  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const key = event.key;
    if (event.ctrlKey && !event.metaKey && !event.altKey) {
      const lower = key.toLowerCase();
      if (lower === 'l') {
        event.preventDefault();
        clearTerminal();
        return;
      }
      if (lower === 'c' && input.selectionStart === input.selectionEnd) {
        event.preventDefault();
        if (secretRef.current) {
          push([{ type: 'input', content: '^C', segments: [{ text: `${secretRef.current.label} `, tone: 'dim' }, { text: '^C', tone: 'red' }] }]);
          secretRef.current = null;
          setSecret(null);
        } else {
          push([{
            type: 'input', content: `${username}@${hostname}:${cwdRef.current}$ ${currentInput}^C`,
            command: `${currentInput}^C`,
            prompt: { user: username, host: hostname, cwd: cwdRef.current, branch },
          }]);
        }
        setCurrentInput('');
        setHistoryIndex(-1);
        return;
      }
      if (lower === 'u') { event.preventDefault(); setCurrentInput(''); return; }
      if (lower === 'a') { event.preventDefault(); input.setSelectionRange(0, 0); return; }
      if (lower === 'e') { event.preventDefault(); input.setSelectionRange(input.value.length, input.value.length); return; }
      if (lower === 'w') {
        event.preventDefault();
        setCurrentInput(currentInput.replace(/\s*\S*\s*$/, ''));
        return;
      }
      return;
    }
    if (secretRef.current) return;
    if (key === 'ArrowUp') { event.preventDefault(); navigateHistory('up'); }
    else if (key === 'ArrowDown') { event.preventDefault(); navigateHistory('down'); }
    else if (key === 'Tab') { event.preventDefault(); complete(); }
    else if (key === 'Escape') { setCurrentInput(''); setHistoryIndex(-1); }
    else if (key === 'ArrowRight' && input.selectionStart === input.value.length && input.selectionEnd === input.value.length) {
      const suggestion = getSuggestion(currentInput);
      if (suggestion) { event.preventDefault(); setCurrentInput(currentInput + suggestion); }
    }
  }, [clearTerminal, complete, currentInput, getSuggestion, hostname, navigateHistory, push, username]);

  const getPrompt = useCallback(() => `${username}@${hostname}:${currentDirectory}$ `, [username, hostname, currentDirectory]);

  return {
    lines,
    currentInput,
    commandHistory,
    historyIndex,
    currentDirectory,
    status,
    isTyping,
    username,
    hostname,
    branch,
    promptInfo: { user: username, host: hostname, cwd: currentDirectory, branch },
    secretLabel: secret?.label ?? null,
    theme,
    executeCommand,
    print: push,
    submit,
    simulateTyping,
    setCurrentInput,
    setHistoryIndex,
    clearTerminal,
    addLine,
    addLines,
    navigateHistory,
    getCompletions,
    getSuggestion,
    complete,
    handleKeyDown,
    getPrompt,
  };
}
