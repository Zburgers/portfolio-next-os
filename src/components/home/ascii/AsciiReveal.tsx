'use client';

/* An image that develops out of its own ASCII dither. The server renders a plain <img>
   (the no-JS and reduced-motion experience); on the client a canvas plate built from
   the image's pixels covers it and sweeps away when the trigger fires. */

import { useEffect, useRef } from 'react';
import { monoFamily, paletteKey, readPalette } from './glyphs';
import { DitherPlate } from './dither';

export type AsciiRevealProps = {
  src: string;
  alt: string;
  className?: string;
  /** 'inview' (default): image develops out of ASCII dither when scrolled into view.
   *  'hover': stays ASCII until hovered/focused. 'manual': controlled by `revealed`. */
  trigger?: 'inview' | 'hover' | 'manual';
  revealed?: boolean;
  /** Intrinsic aspect ratio as width/height, used to reserve space (default 16/10). */
  aspect?: number;
};

const DEVELOP_MS = 900;
const GLITCH_MS = 620;
const HOLD_MS = 350;

type Api = { setRevealed: (v: boolean) => void };

/* Inline so the plate's backing store (sized from the box) can never push the box. */
const FILL = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const;
const IMG_STYLE = { ...FILL, maxWidth: 'none', objectFit: 'cover' } as const;
const CANVAS_STYLE = { ...FILL, pointerEvents: 'none' } as const; // display stays in CSS (hidden when static)

export function AsciiReveal({ src, alt, className, trigger = 'inview', revealed, aspect = 16 / 10 }: AsciiRevealProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const apiRef = useRef<Api | null>(null);
  const revealedRef = useRef(!!revealed);

  // declared first so the engine effect below sees the current value on mount
  useEffect(() => {
    revealedRef.current = !!revealed;
    apiRef.current?.setRevealed(!!revealed);
  }, [revealed]);

  useEffect(() => {
    const root = rootRef.current;
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!root || !img || !canvas) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.dataset.state = 'static';
      return () => {
        delete root.dataset.state;
      };
    }

    // a hover reveal on a device that can't hover behaves like a scroll reveal
    const mode = trigger === 'hover' && window.matchMedia('(hover: none)').matches ? 'inview' : trigger;
    const plate = new DitherPlate(canvas);
    const host = (root.closest('a, button, [tabindex]') as HTMLElement | null) ?? root;

    let want = mode === 'manual' ? revealedRef.current : false;
    let progress = 0; // 0 plate … 1 photo
    let readyAt = 0;
    let seenAt = 0; // when the plate was first on screen (inview)
    let failed = false;
    let raf = 0;
    let anim: 'none' | 'develop' | 'glitch' = 'none';
    let last = 0;
    let glitchStart = 0;
    let glitchEnd = 0;
    let hold = 0;
    let printedIn = ''; // palette the plate was last built with

    const setState = (s: string) => {
      if (root.dataset.state !== s) root.dataset.state = s;
    };
    const setMask = () => {
      const f = DitherPlate.front(progress) - 0.16;
      root.style.setProperty('--nx-ascii-a', String(((f - 0.3) / 0.7).toFixed(4)));
      root.style.setProperty('--nx-ascii-b', String((f / 0.7 + 0.06).toFixed(4)));
    };
    const settle = () => {
      if (progress >= 1) {
        setState('revealed');
        plate.clear();
      } else if (progress <= 0) {
        setState('dither');
        plate.drawDevelop(0);
      } else plate.drawDevelop(progress);
      setMask();
    };

    const build = () => {
      if (failed) return false;
      const r = root.getBoundingClientRect();
      const palette = readPalette(root);
      if (!plate.build(img, r.width, r.height, monoFamily(canvas), palette)) return false;
      printedIn = paletteKey(palette);
      if (!readyAt) readyAt = performance.now();
      return true;
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(64, now - last);
      last = now;
      if (anim === 'glitch') {
        const t = (now - glitchStart) / GLITCH_MS;
        plate.drawGlitch(t);
        if (t >= 1) {
          anim = 'none';
          plate.clear();
          return;
        }
        raf = requestAnimationFrame(frame);
        return;
      }
      if (now < hold) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const target = want ? 1 : 0;
      const dir = target > progress ? 1 : -1;
      progress = Math.max(0, Math.min(1, progress + (dir * dt) / DEVELOP_MS));
      setState(dir > 0 ? 'developing' : 'reversing');
      plate.drawDevelop(progress);
      setMask();
      if ((dir > 0 && progress >= 1) || (dir < 0 && progress <= 0)) {
        anim = 'none';
        settle();
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    /** Move toward whatever `want` says, holding the plate on screen briefly first. */
    const update = () => {
      if (failed || !plate.ready) return;
      const target = want ? 1 : 0;
      if (anim === 'glitch' || progress === target) return;
      if (want && progress === 0) {
        const shownSince = Math.max(readyAt, seenAt || readyAt);
        hold = shownSince + HOLD_MS;
      } else hold = 0;
      anim = 'develop';
      start();
    };

    const glitch = () => {
      const now = performance.now();
      if (anim !== 'none' || progress < 1 || !plate.ready || now < glitchEnd) return;
      anim = 'glitch';
      glitchStart = now;
      glitchEnd = now + GLITCH_MS + 900;
      start();
    };

    // ----- image lifecycle -----
    const onLoad = () => {
      if (!build()) {
        // unreadable pixels: no plate, just the photo
        failed = true;
        setState('static');
        return;
      }
      settle();
      update();
    };
    const onError = () => {
      failed = true;
      cancelAnimationFrame(raf);
      raf = 0;
      setState('error');
    };
    setState('pending');
    setMask();
    if (img.complete) {
      if (img.naturalWidth > 0) onLoad();
      else if (img.currentSrc || img.src) onError();
    }
    img.addEventListener('load', onLoad);
    img.addEventListener('error', onError);

    // ----- triggers -----
    let io: IntersectionObserver | undefined;
    if (mode === 'inview') {
      io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io?.disconnect();
          seenAt = performance.now();
          want = true;
          update();
        },
        { threshold: 0.4 },
      );
      io.observe(root);
    }
    const onEnter = () => {
      if (mode === 'hover') {
        want = true;
        update();
      } else glitch();
    };
    const onLeave = () => {
      if (mode !== 'hover') return;
      want = false;
      update();
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!host.contains(e.relatedTarget as Node | null)) onLeave();
    };
    host.addEventListener('pointerenter', onEnter);
    host.addEventListener('pointerleave', onLeave);
    host.addEventListener('focusin', onEnter);
    host.addEventListener('focusout', onFocusOut);

    apiRef.current = {
      setRevealed: (v) => {
        if (mode !== 'manual') return;
        want = v;
        update();
      },
    };

    // ----- resize: re-sample while the plate is (partly) visible -----
    const ro = new ResizeObserver(() => {
      if (failed || !img.complete || !img.naturalWidth) return;
      const r = root.getBoundingClientRect();
      if (Math.abs(r.width - plate.builtW) < 2 && Math.abs(r.height - plate.builtH) < 2) return;
      if (!build()) return;
      if (anim === 'none') settle();
    });
    ro.observe(root);

    // ----- theme: the plate is printed in the page's ink, so a theme switch re-prints it -----
    const mo = new MutationObserver(() => {
      if (failed || !img.complete || !img.naturalWidth) return;
      if (paletteKey(readPalette(root)) === printedIn) return;
      if (!build()) return;
      if (anim === 'none') settle();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-nx-theme'] });

    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      ro.disconnect();
      mo.disconnect();
      img.removeEventListener('load', onLoad);
      img.removeEventListener('error', onError);
      host.removeEventListener('pointerenter', onEnter);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('focusin', onEnter);
      host.removeEventListener('focusout', onFocusOut);
      apiRef.current = null;
      delete root.dataset.state;
    };
  }, [src, trigger]);

  return (
    <div
      ref={rootRef}
      className={className ? `nx-ascii ${className}` : 'nx-ascii'}
      style={{ aspectRatio: String(aspect), position: 'relative', overflow: 'hidden' }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={imgRef} className="nx-ascii__img" src={src} alt={alt} loading="lazy" decoding="async" style={IMG_STYLE} />
      <canvas ref={canvasRef} className="nx-ascii__canvas" aria-hidden="true" style={CANVAS_STYLE} />
      <span className="nx-ascii__plate" aria-hidden="true">
        <span className="nx-label">{alt}</span>
      </span>
    </div>
  );
}
