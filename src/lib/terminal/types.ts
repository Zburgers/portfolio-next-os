import type { ActivityResponse } from '@/lib/activity-types';

export type Tone =
  | 'fg' | 'dim' | 'accent' | 'red' | 'green' | 'yellow' | 'blue'
  | 'magenta' | 'cyan' | 'orange' | 'white';

/** One styled run of text. Pure data: the renderer never injects HTML. */
export interface Segment {
  text: string;
  tone?: Tone;
  bold?: boolean;
  italic?: boolean;
  /** Opens in a new tab (or mailto:). */
  href?: string;
  /** Clickable: runs this command in the terminal that rendered it. */
  command?: string;
  title?: string;
  /** Paints the run as an ANSI colour swatch (0-15 from the active theme). */
  swatch?: number;
  /** Raw CSS colours, only from trusted data (theme previews). */
  color?: string;
  background?: string;
}

export type Row = Segment[];

export type RichBlock =
  | { kind: 'rows'; rows: Row[]; nowrap?: boolean }
  | { kind: 'neofetch'; art: Row[]; info: Row[]; compact?: boolean; animated?: 'moon' }
  | { kind: 'matrix' };

export interface PromptInfo {
  user: string;
  host: string;
  cwd: string;
  branch: string;
}

export interface TerminalLine {
  id?: number;
  type: 'input' | 'output' | 'error' | 'success';
  /** Plain-text form. Always set; used for a11y, history and fallbacks. */
  content: string;
  timestamp?: Date;
  /** A single styled line. */
  segments?: Row;
  /** A multi-row rich block (neofetch, tables, graphs, matrix). */
  block?: RichBlock;
  /** Set on echoed input lines so they render with the powerline prompt. */
  prompt?: PromptInfo;
  command?: string;
}

export type LineSpec = Omit<TerminalLine, 'id' | 'timestamp'>;

export type TerminalStatus = 'idle' | 'processing' | 'error' | 'success' | 'panic';

export interface CommandResult {
  lines?: LineSpec[];
  status?: TerminalStatus;
}

export interface CommandContext {
  /** 'brand' = the embedded homepage terminal; 'os' = the desktop terminal. */
  variant: 'os' | 'brand';
  args: string[];
  raw: string;
  cwd: string;
  user: string;
  host: string;
  history: string[];
  activity: ActivityResponse | null;
  activityLoading: boolean;
  setCwd: (path: string) => void;
  clear: () => void;
  open: (item: string) => void;
  exit: () => void;
  setTheme: (name: string) => void;
  currentTheme: string;
  /** Ask for a masked line; `onSubmit` receives the typed text. */
  askSecret: (label: string, onSubmit: () => CommandResult | void) => void;
}

export type CommandGroup = 'Profile' | 'Packages' | 'Files' | 'System' | 'Fun';

export interface CommandDef {
  name: string;
  aliases?: string[];
  group: CommandGroup;
  summary: string;
  usage?: string;
  /** Extra man-page paragraphs. */
  details?: string[];
  examples?: string[];
  hidden?: boolean;
  /** How the command is displayed and what a click runs inside `help`. */
  label?: string;
  helpRun?: string;
  run: (ctx: CommandContext) => CommandResult | void;
}
