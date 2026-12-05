'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, MotionConfig, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useLenis } from 'lenis/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Wordmark } from '@/components/brand/Mark';
import { profile } from '@/lib/profile';
import { toggleNxTheme, useNxTheme } from './theme';
import { EASE_IO, EASE_OUT, goToSection, useFocusTrap, useReducedMotionSafe, useScrollLock } from './story/hooks';

const SECTIONS = [
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'open-source', label: 'Open source' },
  { id: 'signal', label: 'Signal' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'contact', label: 'Contact' },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];

function openPalette() {
  window.dispatchEvent(new CustomEvent('nx:palette'));
}

/** Which chapter crosses the middle of the viewport. */
function useActiveSection() {
  const [active, setActive] = useState<SectionId | null>(null);
  useEffect(() => {
    const visible = new Set<string>();
    const ids = SECTIONS.map((s) => s.id);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const current = [...ids].reverse().find((id) => visible.has(id)) ?? null;
        setActive(current);
      },
      { rootMargin: '-45% 0px -54% 0px' },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);
  return active;
}

export default function Nav() {
  const reduce = useReducedMotionSafe();
  const lenis = useLenis();
  const active = useActiveSection();
  const theme = useNxTheme();
  const { scrollY, scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    if (y < 160) return setHidden(false);
    const focusInside = headerRef.current?.contains(document.activeElement) ?? false;
    if (y > prev + 4 && !focusInside) setHidden(true);
    else if (y < prev - 4) setHidden(false);
  });

  useScrollLock(menuOpen);
  const restore = useFocusTrap(sheetRef, menuOpen, () => setMenuOpen(false));

  // Close the sheet if the viewport grows into desktop layout.
  useEffect(() => {
    if (!menuOpen) return;
    const mql = window.matchMedia('(min-width: 1100px)');
    const onChange = () => mql.matches && setMenuOpen(false);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [menuOpen]);

  const onMenuLink = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    restore.current = false;
    setMenuOpen(false);
    // Let the sheet release the scroll lock first, then glide to the chapter.
    requestAnimationFrame(() => goToSection(id, lenis, reduce));
  };

  return (
    <MotionConfig reducedMotion="user">
      <header
        ref={headerRef}
        className="nx-nav"
        data-scrolled={scrolled || undefined}
        data-hidden={(hidden && !menuOpen) || undefined}
        onFocusCapture={() => setHidden(false)}
      >
        <div className="nx-nav__bar">
          <a href="#top" className="nx-nav__brand" aria-label="naki, back to top">
            <Wordmark />
          </a>

          <nav className="nx-nav__links" aria-label="Sections">
            <ul>
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="nx-nav__link" aria-current={active === s.id ? 'location' : undefined}>
                    {s.label}
                    {active === s.id ? (
                      <motion.span
                        layoutId="nx-nav-indicator"
                        className="nx-nav__indicator"
                        aria-hidden="true"
                        transition={{ duration: 0.28, ease: 'linear' }}
                      />
                    ) : null}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nx-nav__aside">
            <a href={profile.blogUrl} className="nx-nav__aux" target="_blank" rel="noreferrer">
              Blog
              <ArrowUpRight size={13} aria-hidden="true" />
              <span className="nx-sr"> (opens in a new tab)</span>
            </a>
            <a href="/resume" className="nx-nav__aux">
              Résumé
            </a>
            <button type="button" className="nx-nav__cmd" onClick={openPalette} aria-label="Open command palette" aria-keyshortcuts="Meta+K Control+K">
              <span className="nx-nav__cmd-text" aria-hidden="true">
                Search
              </span>
              <kbd className="nx-kbd" aria-hidden="true">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              className="nx-nav__theme"
              onClick={toggleNxTheme}
              aria-pressed={theme === 'night'}
              aria-label="Night run"
            >
              <span className="nx-nav__theme-swatch" aria-hidden="true" />
              <span className="nx-nav__theme-text" aria-hidden="true">
                {theme === 'night' ? 'Night' : 'Paper'}
              </span>
            </button>
            <button
              type="button"
              className="nx-nav__menu"
              aria-expanded={menuOpen}
              aria-controls="nx-menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={18} aria-hidden="true" />
              <span>Menu</span>
            </button>
          </div>
        </div>
        <motion.div className="nx-nav__progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            key="menu"
            id="nx-menu"
            ref={sheetRef}
            className="nx-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            tabIndex={-1}
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.4, ease: EASE_OUT } }}
            exit={{ opacity: 0, transition: { duration: 0.28, ease: EASE_IO } }}
          >
            <div className="nx-menu__top">
              <a
                href="#top"
                className="nx-nav__brand"
                aria-label="naki, back to top"
                onClick={(e) => onMenuLink(e, 'top')}
              >
                <Wordmark />
              </a>
              <button type="button" className="nx-nav__menu" onClick={() => setMenuOpen(false)} data-autofocus>
                <X size={18} aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <nav aria-label="Sections" className="nx-menu__nav">
              <ul>
                {SECTIONS.map((s, i) => (
                  <li key={s.id} className="nx-menu__item">
                    <motion.a
                      href={`#${s.id}`}
                      className="nx-menu__link"
                      aria-current={active === s.id ? 'location' : undefined}
                      onClick={(e) => onMenuLink(e, s.id)}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.01 + 0.2, ease: 'linear', delay: 0.04 + i * 0.06 }}
                    >
                      <span className="nx-menu__label">{s.label}</span>
                    </motion.a>
                  </li>
                ))}
              </ul>
            </nav>

            <motion.div
              className="nx-menu__foot"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.4 }}
            >
              <a href={profile.blogUrl} className="nx-btn" target="_blank" rel="noreferrer">
                Blog <ArrowUpRight size={14} aria-hidden="true" />
                <span className="nx-sr"> (opens in a new tab)</span>
              </a>
              <a href="/resume" className="nx-btn">
                Résumé
              </a>
              <button type="button" className="nx-btn" onClick={toggleNxTheme} aria-pressed={theme === 'night'}>
                Night run: {theme === 'night' ? 'on' : 'off'}
              </button>
              <button
                type="button"
                className="nx-btn"
                onClick={() => {
                  setMenuOpen(false);
                  requestAnimationFrame(openPalette);
                }}
              >
                Command palette
              </button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}
