export interface TerminalTheme {
  id: string;
  label: string;
  bg: string;
  fg: string;
  accent: string;
  /** ANSI 0-15: black red green yellow blue magenta cyan white, then bright. */
  ansi: string[];
}

export const TERMINAL_THEMES: TerminalTheme[] = [
  {
    id: 'graphite', label: 'Graphite (default)', bg: '#0d131a', fg: '#c9d4d9', accent: '#6fd3c0',
    ansi: ['#1b252e', '#e07b7b', '#84c99a', '#d9b873', '#7aa8d6', '#b59bd8', '#6fd3c0', '#c9d4d9', '#3a4955', '#f09a9a', '#a3dfb4', '#ecd08e', '#98c1e8', '#cdb6ea', '#8fe6d5', '#f2f6f7'],
  },
  {
    id: 'tokyo-night', label: 'Tokyo Night', bg: '#1a1b26', fg: '#c0caf5', accent: '#7aa2f7',
    ansi: ['#15161e', '#f7768e', '#9ece6a', '#e0af68', '#7aa2f7', '#bb9af7', '#7dcfff', '#a9b1d6', '#414868', '#ff899d', '#9fe044', '#faba4a', '#8db0ff', '#c7a9ff', '#a4daff', '#c0caf5'],
  },
  {
    id: 'catppuccin', label: 'Catppuccin Mocha', bg: '#1e1e2e', fg: '#cdd6f4', accent: '#cba6f7',
    ansi: ['#45475a', '#f38ba8', '#a6e3a1', '#f9e2af', '#89b4fa', '#f5c2e7', '#94e2d5', '#bac2de', '#585b70', '#f38ba8', '#a6e3a1', '#f9e2af', '#89b4fa', '#f5c2e7', '#94e2d5', '#a6adc8'],
  },
  {
    id: 'gruvbox', label: 'Gruvbox Dark', bg: '#282828', fg: '#ebdbb2', accent: '#fabd2f',
    ansi: ['#282828', '#cc241d', '#98971a', '#d79921', '#458588', '#b16286', '#689d6a', '#a89984', '#928374', '#fb4934', '#b8bb26', '#fabd2f', '#83a598', '#d3869b', '#8ec07c', '#ebdbb2'],
  },
  {
    id: 'dracula', label: 'Dracula', bg: '#282a36', fg: '#f8f8f2', accent: '#bd93f9',
    ansi: ['#21222c', '#ff5555', '#50fa7b', '#f1fa8c', '#bd93f9', '#ff79c6', '#8be9fd', '#f8f8f2', '#6272a4', '#ff6e6e', '#69ff94', '#ffffa5', '#d6acff', '#ff92df', '#a4ffff', '#ffffff'],
  },
  {
    id: 'nord', label: 'Nord', bg: '#2e3440', fg: '#d8dee9', accent: '#88c0d0',
    ansi: ['#3b4252', '#bf616a', '#a3be8c', '#ebcb8b', '#81a1c1', '#b48ead', '#88c0d0', '#e5e9f0', '#4c566a', '#bf616a', '#a3be8c', '#ebcb8b', '#81a1c1', '#b48ead', '#8fbcbb', '#eceff4'],
  },
];

export const DEFAULT_THEME = 'graphite';
const STORAGE_KEY = 'next-os:terminal-theme';

export const findTheme = (id: string) => TERMINAL_THEMES.find((theme) => theme.id === id || theme.id.replace(/-/g, '') === id.replace(/-/g, ''));

export function readStoredTheme(): string {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && findTheme(stored)) return stored;
  } catch { /* storage may be blocked */ }
  return DEFAULT_THEME;
}

/** Sets the theme on <html> so every terminal surface shares it, and persists it. */
export function applyTheme(id: string, persist = true) {
  const theme = findTheme(id) ?? findTheme(DEFAULT_THEME)!;
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.dataset.termTheme = theme.id;
    const set = (name: string, value: string) => root.style.setProperty(name, value);
    set('--tm-bg', theme.bg);
    set('--tm-fg', theme.fg);
    set('--tm-accent', theme.accent);
    theme.ansi.forEach((color, index) => set(`--tm-c${index}`, color));
  }
  if (persist) {
    try { window.localStorage.setItem(STORAGE_KEY, theme.id); } catch { /* ignore */ }
  }
  return theme;
}
