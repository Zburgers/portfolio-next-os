'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type Lenis from 'lenis';
import { useLenis } from 'lenis/react';
import { fuzzyMatch } from '@/components/palette/fuzzy';
import { toggleNxTheme, useNxTheme } from './theme';
import { buildNxItems, nxGroupOrder, type NxItem } from './palette/items';

interface Row { item: NxItem; indices: number[] }

function Highlight({ text, indices }: { text: string; indices: number[] }) {
  if (!indices.length) return <>{text}</>;
  const hit = new Set(indices);
  return <>{Array.from(text).map((ch, i) => (hit.has(i) ? <mark key={i}>{ch}</mark> : ch))}</>;
}

function jumpTo(id: string, lenis: Lenis | undefined) {
  if (id === 'top') {
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el);
  else el.scrollIntoView({ behavior: 'smooth' });
}

export default function HomePalette() {
  const lenis = useLenis();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const closeTimer = useRef<number>(0);
  const copyTimer = useRef<number>(0);
  const pendingJump = useRef<string | null>(null);
  const uid = useId();
  const theme = useNxTheme();
  const items = useMemo(buildNxItems, []);

  const show = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    if (!returnFocus.current) returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setQuery(''); setActive(0); setCopied(false);
    setMounted(true);
    requestAnimationFrame(() => setOpen(true));
  }, []);
  const close = useCallback((restore = true) => {
    setOpen(false);
    const target = returnFocus.current;
    returnFocus.current = null;
    closeTimer.current = window.setTimeout(() => {
      setMounted(false);
      if (restore && target?.isConnected) target.focus({ preventScroll: true });
    }, 260);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) close(); else show();
      }
    };
    const onEvent = () => { if (!open) show(); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('nx:palette', onEvent);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('nx:palette', onEvent); };
  }, [open, show, close]);

  useEffect(() => () => { window.clearTimeout(closeTimer.current); window.clearTimeout(copyTimer.current); }, []);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  useEffect(() => {
    if (!mounted) return;
    lenis?.stop();
    return () => {
      // start() resets Lenis and cancels any scroll in flight, so section jumps wait for it.
      lenis?.start();
      const id = pendingJump.current;
      pendingJump.current = null;
      if (id) jumpTo(id, lenis);
    };
  }, [mounted, lenis]);

  const rows = useMemo<Row[]>(() => {
    const q = query.trim();
    if (!q) return items.map((item) => ({ item, indices: [] }));
    const out: (Row & { score: number })[] = [];
    for (const item of items) {
      const m = fuzzyMatch(q, item.label);
      if (m) { out.push({ item, indices: m.indices, score: m.score }); continue; }
      const k = q.length > 1 ? fuzzyMatch(q, item.keywords ?? '') : null;
      if (k) out.push({ item, indices: [], score: k.score - 40 });
    }
    return out.sort((a, b) => nxGroupOrder.indexOf(a.item.group) - nxGroupOrder.indexOf(b.item.group) || b.score - a.score).slice(0, 30);
  }, [query, items]);

  useEffect(() => setActive(0), [query]);
  useEffect(() => { listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' }); }, [active]);

  const run = useCallback((item: NxItem) => {
    const c = item.command;
    if (c.kind === 'theme') {
      toggleNxTheme();
      close(true);
      return;
    }
    if (c.kind === 'copy') {
      const done = () => { setCopied(true); window.clearTimeout(copyTimer.current); copyTimer.current = window.setTimeout(() => setCopied(false), 1800); };
      navigator.clipboard?.writeText(c.text).then(done, () => { /* clipboard blocked */ });
      return;
    }
    if (c.kind === 'scroll') {
      // The jump runs when the palette unmounts; see the Lenis effect above.
      pendingJump.current = c.id;
      close(true);
      return;
    }
    close(false);
    if (c.kind === 'external') window.open(c.url, '_blank', 'noopener,noreferrer');
    else window.location.assign(c.url);
  }, [close]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (rows.length ? (a + 1) % rows.length : 0)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (rows.length ? (a - 1 + rows.length) % rows.length : 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); const r = rows[active]; if (r) run(r.item); }
    else if (e.key === 'Tab') { e.preventDefault(); inputRef.current?.focus(); }
  };

  if (!mounted) return null;
  const listId = `${uid}-list`;

  return (
    <div className="nx-pal" data-state={open ? 'open' : 'closed'} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="nx-pal-panel" role="dialog" aria-modal="true" aria-label="Command palette" onKeyDown={onKeyDown}>
        <div className="nx-pal-search">
          <span className="nx-pal-prompt" aria-hidden>&gt;</span>
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={rows[active] ? `${uid}-opt-${active}` : undefined}
            aria-label="Search sections, projects and actions"
            placeholder="Jump to a section, project or link"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            spellCheck={false}
            autoComplete="off"
          />
          <kbd>Esc</kbd>
        </div>
        <div className="nx-pal-list" id={listId} role="listbox" aria-label="Results" ref={listRef} data-lenis-prevent>
          {rows.length === 0 && <div className="nx-pal-empty">Nothing matches &ldquo;{query}&rdquo;</div>}
          {rows.map((row, i) => {
            const header = i === 0 || rows[i - 1].item.group !== row.item.group;
            const isCopy = row.item.command.kind === 'copy';
            return (
              <div key={row.item.id} role="presentation">
                {header && <div className="nx-pal-group" role="presentation">{row.item.group}</div>}
                <div
                  id={`${uid}-opt-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={i === active}
                  className="nx-pal-item"
                  onMouseMove={() => active !== i && setActive(i)}
                  onClick={() => run(row.item)}
                >
                  <span className="nx-pal-label"><Highlight text={row.item.label} indices={row.indices} /></span>
                  <span className="nx-pal-hint">{isCopy && copied ? 'Copied' : row.item.command.kind === 'theme' ? `now: ${theme === 'night' ? 'night run' : 'paper'}` : row.item.hint}</span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="nx-pal-foot" aria-hidden>
          <span><kbd>&uarr;</kbd><kbd>&darr;</kbd> move</span>
          <span><kbd>Enter</kbd> select</span>
          <span><kbd>Esc</kbd> close</span>
        </div>
        <div className="nx-sr" role="status" aria-live="polite">{copied ? 'Email copied to clipboard' : ''}</div>
      </div>
    </div>
  );
}
