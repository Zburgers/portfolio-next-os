'use client';

import { useEffect, useRef, useSyncExternalStore, type RefObject } from 'react';
import { useLenis } from 'lenis/react';

/** Brand easing (matches --nx-ease) for framer-motion transitions. */
export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const EASE_IO: [number, number, number, number] = [0.65, 0, 0.35, 1];

/** Pinned horizontal work rail. Must match the CSS media query in home-story.css exactly. */
export const RAIL_QUERY = '(min-width: 1024px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)';
export const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

/** Hydration-safe matchMedia: renders `serverFallback` on the server and first paint, then the real value. */
export function useMediaQuery(query: string, serverFallback = false) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverFallback,
  );
}

export function useReducedMotionSafe() {
  return useMediaQuery(REDUCED_QUERY);
}

/** Locks page scroll (Lenis and native) while a dialog is open. */
export function useScrollLock(active: boolean) {
  const lenis = useLenis();
  useEffect(() => {
    if (!active) return;
    const html = document.documentElement;
    const body = document.body;
    const gap = window.innerWidth - html.clientWidth;
    const prev = { overflow: html.style.overflow, padding: body.style.paddingRight };
    lenis?.stop();
    html.style.overflow = 'hidden';
    if (gap > 0) body.style.paddingRight = `${gap}px`;
    return () => {
      html.style.overflow = prev.overflow;
      body.style.paddingRight = prev.padding;
      lenis?.start();
    };
  }, [active, lenis]);
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Traps Tab inside `ref` while active, closes on Escape and restores focus to whatever
 * was focused before opening. Set `restore.current = false` before closing to skip the
 * restore (e.g. when a menu link moves focus to a section instead).
 */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, active: boolean, onEscape: () => void) {
  const escRef = useRef(onEscape);
  escRef.current = onEscape;
  const restore = useRef(true);

  useEffect(() => {
    if (!active) return;
    const node = ref.current;
    if (!node) return;
    restore.current = true;
    const previous = document.activeElement as HTMLElement | null;

    const focusables = () =>
      Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.getClientRects().length > 0 && !el.closest('[aria-hidden="true"]'),
      );
    const raf = requestAnimationFrame(() => {
      const first = node.querySelector<HTMLElement>('[data-autofocus]') ?? focusables()[0] ?? node;
      first.focus({ preventScroll: true });
    });

    // Another dialog layered on top (e.g. the ⌘K palette) owns the keyboard while it has focus.
    const focusIsElsewhere = () => {
      const activeEl = document.activeElement;
      return !!activeEl && activeEl !== document.body && !node.contains(activeEl) && !!activeEl.closest('[role="dialog"]');
    };

    const onKey = (event: KeyboardEvent) => {
      if (focusIsElsewhere()) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        escRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) {
        event.preventDefault();
        node.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      if (event.shiftKey && (current === first || !node.contains(current))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (current === last || !node.contains(current))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      if (restore.current && previous && document.contains(previous)) previous.focus({ preventScroll: true });
    };
  }, [active, ref]);

  return restore;
}

/** Scrolls to an in-page section through Lenis when present, and moves focus there for keyboard users. */
export function goToSection(id: string, lenis: ReturnType<typeof useLenis> | undefined, reduce: boolean) {
  const target = document.getElementById(id);
  if (!target) return;
  if (lenis) {
    lenis.start();
    lenis.scrollTo(target);
  } else {
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  history.replaceState(null, '', `#${id}`);
}
