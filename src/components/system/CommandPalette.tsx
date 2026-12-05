'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AppWindow, ArrowUpRight, CornerDownLeft, FolderGit2, Search, SunMoon, Zap, History } from 'lucide-react';
import { useDesktop } from '@/context/DesktopContext';
import { fuzzyMatch } from '@/components/palette/fuzzy';
import { buildItems, groupOrder, type Group, type PaletteItem } from '@/components/palette/items';

const RECENT_KEY = 'palette-recent';
const groupIcon: Record<Group, typeof Search> = { Recent: History, Apps: AppWindow, Projects: FolderGit2, Links: ArrowUpRight, Actions: Zap };

interface Row { item: PaletteItem; group: Group; indices: number[] }

function readRecent(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string').slice(0, 5) : [];
  } catch { return []; }
}
function writeRecent(id: string) {
  try { localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...readRecent().filter((x) => x !== id)].slice(0, 5))); } catch { /* storage unavailable */ }
}

function Highlight({ text, indices }: { text: string; indices: number[] }) {
  if (!indices.length) return <>{text}</>;
  const hit = new Set(indices);
  return <>{Array.from(text).map((ch, i) => (hit.has(i) ? <mark key={i}>{ch}</mark> : ch))}</>;
}

export default function CommandPalette() {
  const { openWindow, setTheme } = useDesktop();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  const [isMac, setIsMac] = useState(false);
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const uid = useId();
  const items = useMemo(buildItems, []);

  useEffect(() => {
    setMounted(true);
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
  }, []);

  const show = useCallback(() => {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setRecent(readRecent());
    setQuery('');
    setActive(0);
    setOpen(true);
  }, []);
  const close = useCallback(() => {
    setOpen(false);
    const target = returnFocus.current;
    returnFocus.current = null;
    window.setTimeout(() => target?.isConnected && target.focus(), 0);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (open) close(); else show();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close, show]);

  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);

  const rows = useMemo<Row[]>(() => {
    const q = query.trim();
    if (!q) {
      const byId = new Map(items.map((i) => [i.id, i]));
      const recents: Row[] = recent.flatMap((id) => { const item = byId.get(id); return item ? [{ item, group: 'Recent' as const, indices: [] }] : []; });
      const rest: Row[] = items.filter((i) => !i.secondary).map((item) => ({ item, group: item.group, indices: [] }));
      return [...recents, ...rest].sort((a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group));
    }
    const scored: (Row & { score: number })[] = [];
    for (const item of items) {
      const m = fuzzyMatch(q, item.label);
      const k = m ? null : fuzzyMatch(q, `${item.keywords ?? ''}`);
      if (m) scored.push({ item, group: item.group, indices: m.indices, score: m.score });
      else if (k && q.length > 1) scored.push({ item, group: item.group, indices: [], score: k.score - 40 });
    }
    return scored
      .sort((a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group) || b.score - a.score)
      .slice(0, 24);
  }, [query, items, recent]);

  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const run = useCallback((item: PaletteItem) => {
    writeRecent(item.id);
    const c = item.command;
    setOpen(false);
    returnFocus.current = null;
    switch (c.kind) {
      case 'app': openWindow(c.appType, c.title, c.payload); break;
      case 'external':
        if (c.url.startsWith('mailto:')) window.location.href = c.url;
        else window.open(c.url, '_blank', 'noopener,noreferrer');
        break;
      case 'navigate': window.location.assign(c.url); break;
      case 'theme': {
        const dark = document.documentElement.getAttribute('data-theme') === 'dark';
        setTheme(dark ? 'light' : 'dark');
        break;
      }
    }
  }, [openWindow, setTheme]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); }
    else if (event.key === 'ArrowDown') { event.preventDefault(); setActive((a) => (rows.length ? (a + 1) % rows.length : 0)); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setActive((a) => (rows.length ? (a - 1 + rows.length) % rows.length : 0)); }
    else if (event.key === 'Home' && event.target !== inputRef.current) setActive(0);
    else if (event.key === 'Enter') { event.preventDefault(); const row = rows[active]; if (row) run(row.item); }
    else if (event.key === 'Tab') {
      // Focus trap: the input is the only tab stop inside the dialog.
      event.preventDefault();
      inputRef.current?.focus();
    }
  };

  if (!mounted) return null;
  const mod = isMac ? '⌘' : 'Ctrl';
  const listId = `${uid}-list`;

  return createPortal(
    <>
      {!open && (
        <button type="button" className="pal-hint" onClick={show} aria-label="Open command palette" aria-keyshortcuts="Control+K Meta+K">
          <kbd>{mod}</kbd><kbd>K</kbd>
        </button>
      )}
      {open && (
        <div className="pal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div className="pal-dialog" role="dialog" aria-modal="true" aria-label="Command palette" onKeyDown={onKeyDown}>
            <div className="pal-search">
              <Search size={16} aria-hidden />
              <input
                ref={inputRef}
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={rows[active] ? `${uid}-opt-${active}` : undefined}
                aria-label="Search apps, projects and actions"
                placeholder="Search apps, projects and actions"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                spellCheck={false}
                autoComplete="off"
              />
              <kbd>Esc</kbd>
            </div>
            <div className="pal-list" id={listId} role="listbox" aria-label="Results" ref={listRef}>
              {rows.length === 0 && <div className="pal-empty">No matches for &ldquo;{query}&rdquo;</div>}
              {rows.map((row, i) => {
                const showHeader = i === 0 || rows[i - 1].group !== row.group;
                const Icon = row.item.command.kind === 'theme' ? SunMoon : groupIcon[row.group];
                return (
                  <div key={`${row.group}:${row.item.id}`} role="presentation">
                    {showHeader && <div className="pal-group" role="presentation">{row.group}</div>}
                    <div
                      id={`${uid}-opt-${i}`}
                      data-index={i}
                      role="option"
                      aria-selected={i === active}
                      className={`pal-item${i === active ? ' is-active' : ''}`}
                      onMouseMove={() => active !== i && setActive(i)}
                      onClick={() => run(row.item)}
                    >
                      <Icon size={15} aria-hidden />
                      <span className="pal-label"><Highlight text={row.item.label} indices={row.indices} /></span>
                      <span className="pal-sub">{row.item.hint}</span>
                      {i === active && <CornerDownLeft size={13} aria-hidden className="pal-enter" />}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="pal-foot" aria-hidden>
              <span><kbd>&uarr;</kbd><kbd>&darr;</kbd> navigate</span>
              <span><kbd>Enter</kbd> select</span>
              <span><kbd>Esc</kbd> close</span>
            </div>
          </div>
        </div>
      )}
    </>,
    document.body,
  );
}
