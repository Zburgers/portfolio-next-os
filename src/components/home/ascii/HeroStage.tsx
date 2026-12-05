'use client';

/* The hero's live layer: ASCII sky + ASCII moon on one rAF loop, the light that follows
   the pointer (and orbits when nobody is steering), click ripples, and the scroll
   hand-off. Copy arrives as server-rendered children. */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ScrambleText } from '../ui/ScrambleText';
import { monoFamily, readPalette, smoothstep } from './glyphs';
import { lunarNow, phaseFromLight, type LunarState, type PhaseName } from './lunar';
import { MOON_RADIUS, MoonRenderer, type Vec3 } from './moon';
import { SkyRenderer } from './sky';

const TAU = Math.PI * 2;
/** A lunation every ~56 s when nobody is steering (quicker through new, where there's little to see). */
const ORBIT = TAU / 56;
/** The idle light holds tonight's real phase this long before it starts to orbit. */
const IDLE_HOLD = 4.5;
/** The animated moon never opens closer than this to new, so the intro has something to resolve. */
const OPEN_MIN = (30 * Math.PI) / 180;
/** Seconds without input before the light goes back to orbiting. */
const HANDBACK = 3.5;
const MOON_DELAY = 0.55;
const WIDE = '(min-width: 960px)';

const pad2 = (n: number) => String(n).padStart(2, '0');

/* Load-bearing layout lives inline, not only in home-hero.css: the canvases' backing
   stores are sized from the stage, so if they ever fell back into flow (stylesheet late,
   mid-HMR, overridden) each resize would grow the stage by dpr× and loop. */
const STAGE_STYLE = { position: 'relative' } as const;
const FILL = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const;
const MOON_CANVAS_STYLE = { display: 'block', width: '100%', height: '100%' } as const;

function lightFromPsi(psi: number, out: Vec3) {
  out.x = Math.sin(psi);
  out.y = 0;
  out.z = -Math.cos(psi);
}

export default function HeroStage({ children, status }: { children: ReactNode; status: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const skyRef = useRef<HTMLCanvasElement>(null);
  const moonRef = useRef<HTMLCanvasElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLElement>(null);
  const litRef = useRef<HTMLSpanElement>(null);
  const stillRef = useRef(false);
  const [phase, setPhase] = useState<PhaseName | null>(null);
  const [lunar, setLunar] = useState<LunarState | null>(null);

  // Scroll hand-off: the moon drifts up and fades, the sky dims. Identity under reduced motion.
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ['start start', 'end start'] });
  const moonY = useTransform(scrollYProgress, (p) => (stillRef.current ? 0 : p * -220));
  const moonOpacity = useTransform(scrollYProgress, (p) => (stillRef.current ? 1 : Math.max(0, 1 - p * 1.6)));
  const moonScale = useTransform(scrollYProgress, (p) => (stillRef.current ? 1 : 1 - p * 0.1));
  const skyOpacity = useTransform(scrollYProgress, (p) => (stillRef.current ? 1 : Math.max(0.12, 1 - p * 1.1)));
  const capOpacity = useTransform(scrollYProgress, (p) => (stillRef.current ? 1 : Math.max(0, 1 - p * 2.2)));

  useEffect(() => {
    const stage = stageRef.current;
    const skyCanvas = skyRef.current;
    const moonCanvas = moonRef.current;
    const slot = slotRef.current;
    if (!stage || !skyCanvas || !moonCanvas || !slot) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let still = motionQuery.matches;
    stillRef.current = still;

    const lunarState = lunarNow();
    setLunar(lunarState);

    const sky = new SkyRenderer(skyCanvas);
    const moon = new MoonRenderer(moonCanvas);

    // ----- light: opens on tonight's phase (nudged off new), then orbits -----
    let psi = ((lunarState.elongation % TAU) + TAU) % TAU;
    if (psi < OPEN_MIN) psi = OPEN_MIN;
    else if (psi > TAU - OPEN_MIN) psi = TAU - OPEN_MIN;
    const light: Vec3 = { x: 0, y: 0, z: 0 };
    lightFromPsi(psi, light);
    const target: Vec3 = { x: light.x, y: light.y, z: light.z };
    let mode: 'orbit' | 'follow' | 'drag' = 'orbit';

    // ----- pointer (stage css px) -----
    const pointer = { cx: 0, cy: 0, x: -1e4, y: -1e4, inside: false, touch: false, dragging: false, dragX: 0, last: -1e9 };
    const lens = { x: -1e4, y: -1e4, strength: 0 };
    const moonPos = { x: 0, y: 0, r: 0 };
    let stageW = 1;
    let stageTop = 0;
    let stageLeft = 0;

    const t0 = performance.now();
    const clock = () => (performance.now() - t0) / 1000;

    const aimAt = (px: number, py: number, out: Vec3) => {
      const dx = px - moonPos.x;
      const dy = py - moonPos.y;
      const dist = Math.hypot(dx, dy);
      const reach = Math.max(stageW * 0.8, moonPos.r * 5);
      const el = Math.PI * Math.min(0.985, Math.pow(dist / reach, 0.9));
      let ux = 1;
      let uy = 0;
      if (dist > 0.5) {
        ux = dx / dist;
        uy = (dy / dist) * 0.7;
        const ul = Math.hypot(ux, uy) || 1;
        ux /= ul;
        uy /= ul;
      }
      const s = Math.sin(el);
      out.x = ux * s;
      out.y = uy * s;
      out.z = Math.cos(el);
    };

    // ----- caption (phase name with a little hysteresis so it never chatters) -----
    let shownPhase: PhaseName | null = null;
    let pendingPhase: PhaseName | null = null;
    let pendingSince = 0;
    let shownLit = -1;
    const caption = (now: number, immediate = false) => {
      const p = phaseFromLight(light.x, light.z);
      if (p !== shownPhase) {
        if (p !== pendingPhase) {
          pendingPhase = p;
          pendingSince = now;
        }
        if (immediate || now - pendingSince > 0.22) {
          shownPhase = p;
          setPhase(p);
        }
      } else pendingPhase = null;
      const lit = Math.round(((1 + light.z) / 2) * 100);
      if (lit !== shownLit && litRef.current) {
        shownLit = lit;
        litRef.current.textContent = `${lit}% lit`;
      }
    };

    // ----- layout -----
    let laidW = -1;
    let laidH = -1;
    let laidSlot = -1;
    let laidDpr = -1;
    const layout = (force = false) => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const sr = stage.getBoundingClientRect();
      const mr = slot.getBoundingClientRect();
      // resize notifications that don't change anything we draw from are dropped
      if (!force && Math.abs(sr.width - laidW) < 0.5 && Math.abs(sr.height - laidH) < 0.5 && Math.abs(mr.width - laidSlot) < 0.5 && dpr === laidDpr) return;
      laidW = sr.width;
      laidH = sr.height;
      laidSlot = mr.width;
      laidDpr = dpr;
      const wide = window.matchMedia(WIDE).matches;
      // the path clears the copy beside the moon, or the moon's own caption when stacked
      const clear = (wide ? copyRef.current : capRef.current)?.getBoundingClientRect();
      const family = monoFamily(skyCanvas);
      // the canvases print in the theme's ink, read fresh on every forced layout
      const palette = readPalette(stage);
      stageW = sr.width;
      stageTop = sr.top;
      stageLeft = sr.left;
      moonPos.x = mr.left - sr.left + mr.width / 2;
      moonPos.y = mr.top - sr.top + mr.height / 2;
      moonPos.r = mr.width * MOON_RADIUS;
      sky.layout({
        w: sr.width,
        // backstop: the hero is about a screen tall; never allocate a runaway backing store
        h: Math.min(sr.height, Math.max(1400, window.innerHeight * 2.5)),
        dpr,
        family,
        moon: moonPos,
        wide,
        top: parseFloat(getComputedStyle(stage).paddingTop) || 64,
        copyTop: clear ? clear.top - sr.top : sr.height * 0.3,
        current: lunarState.index,
        palette,
      });
      moon.layout(mr.width, dpr, family, palette);
      if (still) drawStill();
    };

    const drawStill = () => {
      lightFromPsi(lunarState.elongation, light);
      sky.draw(1e3, lens, true);
      moon.draw(0, light, Infinity);
      caption(0, true);
    };

    // ----- loop -----
    let raf = 0;
    let running = false;
    let visible = true;
    let lastDraw = 0;
    let introDone = false;

    const steer = (t: number, dt: number) => {
      const since = t - pointer.last;
      if (pointer.dragging || (pointer.touch && since < HANDBACK)) {
        mode = 'drag';
        lightFromPsi(psi, target);
      } else if (!pointer.touch && pointer.inside && since < HANDBACK) {
        mode = 'follow';
        aimAt(pointer.x, pointer.y, target);
      } else {
        if (mode !== 'orbit') {
          psi = Math.atan2(light.x, -light.z);
          mode = 'orbit';
        }
        const near = (1 + Math.cos(psi)) / 2; // 1 at new
        psi += ORBIT * (1 + 2.5 * near * near * near) * smoothstep(IDLE_HOLD, IDLE_HOLD + 4, t) * dt;
        if (psi > TAU) psi -= TAU;
        lightFromPsi(psi, target);
      }
      const k = 1 - Math.exp(-dt * (mode === 'follow' ? 4.5 : 3.2));
      light.x += (target.x - light.x) * k;
      light.y += (target.y - light.y) * k;
      light.z += (target.z - light.z) * k;
      const len = Math.hypot(light.x, light.y, light.z);
      if (len < 1e-3) {
        light.x = 1;
        light.y = 0;
        light.z = 0;
      } else {
        light.x /= len;
        light.y /= len;
        light.z /= len;
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const t = (now - t0) / 1000;
      const hot =
        !introDone || pointer.dragging || t - pointer.last < 1.5 || sky.hasRipples() || Math.abs(lens.strength - (pointer.inside ? 1 : 0)) > 0.01;
      // settle to ~30 fps when nothing is being touched: the sky only twinkles, the moon only drifts
      if (!hot && now - lastDraw < 32) return;
      const dt = Math.min(0.1, (now - lastDraw) / 1000);
      lastDraw = now;
      steer(t, dt);
      lens.strength += ((pointer.inside ? 1 : 0) - lens.strength) * (1 - Math.exp(-dt * 7));
      lens.x = pointer.x;
      lens.y = pointer.y;
      sky.moonShift(moonY.get(), moonOpacity.get());
      sky.draw(t, lens);
      const resolving = moon.draw(t, light, t - MOON_DELAY);
      if (!resolving && t > 3.6) introDone = true;
      caption(t);
    };

    const sync = () => {
      const should = visible && !document.hidden && !still;
      if (should && !running) {
        running = true;
        lastDraw = performance.now() - 16;
        raf = requestAnimationFrame(frame);
      } else if (!should && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    // ----- input -----
    const local = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      stageTop = r.top;
      stageLeft = r.left;
      pointer.cx = e.clientX;
      pointer.cy = e.clientY;
      pointer.x = e.clientX - stageLeft;
      pointer.y = e.clientY - stageTop;
    };
    const onMove = (e: PointerEvent) => {
      if (still) return;
      const touch = e.pointerType === 'touch';
      if (touch && !pointer.dragging) return;
      local(e);
      pointer.touch = touch;
      pointer.inside = true;
      pointer.last = clock();
      if (touch) {
        psi += ((e.clientX - pointer.dragX) / Math.max(320, stageW)) * Math.PI * 1.6;
        pointer.dragX = e.clientX;
      }
    };
    const onDown = (e: PointerEvent) => {
      if (still) return;
      local(e);
      const touch = e.pointerType === 'touch';
      pointer.touch = touch;
      pointer.last = clock();
      if (touch) {
        pointer.dragging = true;
        pointer.inside = true;
        pointer.dragX = e.clientX;
        psi = Math.atan2(light.x, -light.z);
      }
      const el = e.target as Element | null;
      if (!el?.closest('a, button, input, textarea, select, [role="button"]')) sky.ripple(pointer.x, pointer.y, clock());
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      pointer.dragging = false;
      pointer.inside = false;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointer.inside = false;
    };
    const onScroll = () => {
      if (!pointer.inside || pointer.touch) return;
      const r = stage.getBoundingClientRect();
      pointer.x = pointer.cx - r.left;
      pointer.y = pointer.cy - r.top;
    };
    stage.addEventListener('pointermove', onMove, { passive: true });
    stage.addEventListener('pointerdown', onDown, { passive: true });
    stage.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    // ` jumps to the terminal chapter (the hint on the ghost button)
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '`' || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      const link = stage.querySelector<HTMLAnchorElement>('a[href="#terminal"]');
      if (!link || !document.getElementById('terminal')) return;
      e.preventDefault();
      link.click();
      window.setTimeout(() => document.querySelector<HTMLInputElement>('#terminal input')?.focus({ preventScroll: true }), 900);
    };
    window.addEventListener('keydown', onKey);

    // ----- lifecycle -----
    let layoutRaf = 0;
    const scheduleLayout = (force = false) => {
      cancelAnimationFrame(layoutRaf);
      layoutRaf = requestAnimationFrame(() => layout(force));
    };
    const ro = new ResizeObserver(() => scheduleLayout());
    ro.observe(stage);
    ro.observe(slot);
    // paper ↔ night: the tokens change under us, so re-print both canvases
    const themeObserver = new MutationObserver(() => scheduleLayout(true));
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-nx-theme'] });
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0 },
    );
    io.observe(stage);
    const onVisibility = () => sync();
    document.addEventListener('visibilitychange', onVisibility);
    const onMotionPref = (e: MediaQueryListEvent) => {
      still = e.matches;
      stillRef.current = still;
      if (still) {
        pointer.inside = false;
        lens.strength = 0;
        drawStill();
      }
      sync();
    };
    motionQuery.addEventListener('change', onMotionPref);
    let alive = true;
    document.fonts?.ready.then(() => alive && scheduleLayout(true));

    layout(true);
    caption(0, true);
    sync();

    return () => {
      alive = false;
      running = false;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(layoutRaf);
      ro.disconnect();
      themeObserver.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      motionQuery.removeEventListener('change', onMotionPref);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, [moonY, moonOpacity]);

  return (
    <div ref={stageRef} className="nx-hero__stage" style={STAGE_STYLE}>
      <motion.canvas ref={skyRef} className="nx-hero__sky" aria-hidden="true" style={{ ...FILL, pointerEvents: 'none', opacity: skyOpacity }} />
      <div className="nx-wrap nx-hero__grid">
        <div ref={copyRef} className="nx-hero__copy">
          {children}
        </div>
        <figure className="nx-hero__moon">
          <div ref={slotRef} className="nx-hero__slot">
            <motion.div className="nx-hero__body" style={{ ...FILL, y: moonY, opacity: moonOpacity, scale: moonScale }}>
              <canvas ref={moonRef} className="nx-hero__moonCanvas" aria-hidden="true" style={MOON_CANVAS_STYLE} />
            </motion.div>
          </div>
          <motion.figcaption ref={capRef} className="nx-hero__cap" style={{ opacity: capOpacity }}>
            <p className="nx-hero__phase">
              <span className="nx-label nx-hero__phaseKey">Phase</span>
              <span className="nx-label nx-hero__phaseName">
                {phase ? <ScrambleText text={phase} trigger="mount" duration={560} /> : ' '}
              </span>
              <span className="nx-label nx-hero__lit" ref={litRef} />
            </p>
            <p className="nx-hero__gloss">
              <em>nakshatra</em> (n.): a lunar mansion<span className="nx-hero__glossTail">; one of the 27 sectors of the moon’s path</span>.
            </p>
            <p className="nx-label nx-hero__mansion">
              {lunar ? (
                <>
                  Moon in <span className="nx-hero__mansionName">{lunar.name}</span>{' '}
                  <span className="nx-hero__mansionIdx">
                    <span className="nx-hero__mansionSep" aria-hidden="true">
                      ·{' '}
                    </span>
                    {pad2(lunar.index + 1)}/27
                  </span>
                </>
              ) : (
                ' '
              )}
            </p>
          </motion.figcaption>
        </figure>
      </div>
      <div className="nx-wrap nx-hero__bar">{status}</div>
    </div>
  );
}
