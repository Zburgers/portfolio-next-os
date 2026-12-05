'use client';

import { useEffect, useState } from 'react';

/** Paper is the default print run; night is the opt-in dark run. */
export type NxTheme = 'paper' | 'night';

const KEY = 'nx-theme';
export const NX_THEME_EVENT = 'nx:theme';

export function readNxTheme(): NxTheme {
  if (typeof document === 'undefined') return 'paper';
  return document.documentElement.dataset.nxTheme === 'night' ? 'night' : 'paper';
}

export function setNxTheme(theme: NxTheme) {
  const root = document.documentElement;
  if (theme === 'night') root.dataset.nxTheme = 'night';
  else delete root.dataset.nxTheme;
  try {
    if (theme === 'night') localStorage.setItem(KEY, 'night');
    else localStorage.removeItem(KEY);
  } catch { /* storage blocked */ }
  window.dispatchEvent(new CustomEvent(NX_THEME_EVENT, { detail: theme }));
}

export function toggleNxTheme() {
  setNxTheme(readNxTheme() === 'night' ? 'paper' : 'night');
}

/** Current theme, kept in sync with toggles from the nav or the palette. */
export function useNxTheme(): NxTheme {
  const [theme, setTheme] = useState<NxTheme>('paper');
  useEffect(() => {
    setTheme(readNxTheme());
    const on = () => setTheme(readNxTheme());
    window.addEventListener(NX_THEME_EVENT, on);
    return () => window.removeEventListener(NX_THEME_EVENT, on);
  }, []);
  return theme;
}
