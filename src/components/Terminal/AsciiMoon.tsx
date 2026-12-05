'use client';

import { useEffect, useRef } from 'react';

/**
 * An ASCII moon whose phase slowly cycles ("nakshatra" = lunar mansion).
 * One rAF loop, throttled to ~20fps, paused while offscreen or when the tab is hidden.
 * Reduced motion draws a single static frame. The unlit disc is a static layer drawn once.
 */
const COLS = 34;
const ROWS = 17;
const RAMP = ' .,:;-=+*#%@';
const PERIOD_MS = 28000;
const FRAME_MS = 50;

type Cell = { nx: number; ny: number; nz: number; texture: number };

function buildCells(): (Cell | null)[] {
  const cells: (Cell | null)[] = [];
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      // Terminal cells are ~2x taller than wide, so x spans twice as many columns as y rows.
      const nx = ((x + 0.5) / COLS) * 2 - 1;
      const ny = ((y + 0.5) / ROWS) * 2 - 1;
      const r2 = nx * nx + ny * ny;
      if (r2 > 1) {
        cells.push(null);
        continue;
      }
      // Cheap deterministic "maria" texture.
      const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const noise = h - Math.floor(h);
      const maria = Math.sin(x * 0.62 + 1.3) * Math.cos(y * 0.9 + 0.4);
      cells.push({ nx, ny, nz: Math.sqrt(1 - r2), texture: 0.86 + noise * 0.07 + maria * 0.07 });
    }
  }
  return cells;
}

const CELLS = buildCells();

const limb = (() => {
  const out: string[] = [];
  for (let y = 0; y < ROWS; y += 1) {
    let line = '';
    for (let x = 0; x < COLS; x += 1) line += CELLS[y * COLS + x] ? '·' : ' ';
    out.push(line);
  }
  return out.join('\n');
})();

function frame(phase: number): string {
  // phase 0..1: 0 new, 0.5 full. Light direction sweeps around the sphere.
  const angle = phase * Math.PI * 2;
  const lightX = Math.sin(angle); // +1 at first quarter: lit on the right
  const lightZ = -Math.cos(angle); // -1 new (behind), +1 full (toward viewer)
  const out: string[] = [];
  for (let y = 0; y < ROWS; y += 1) {
    let line = '';
    for (let x = 0; x < COLS; x += 1) {
      const c = CELLS[y * COLS + x];
      if (!c) {
        line += ' ';
        continue;
      }
      const lit = c.nx * lightX + c.nz * lightZ;
      if (lit <= 0.02) {
        line += ' ';
        continue;
      }
      const v = Math.min(1, lit * c.texture * 1.1);
      line += RAMP[Math.max(1, Math.min(RAMP.length - 1, Math.round(v * (RAMP.length - 1))))];
    }
    out.push(line);
  }
  return out.join('\n');
}

export default function AsciiMoon() {
  const rootRef = useRef<HTMLDivElement>(null);
  const litRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const lit = litRef.current;
    if (!root || !lit) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Start at a waxing gibbous so the first frame already looks like a moon.
    const startPhase = 0.36;
    lit.textContent = frame(startPhase);
    if (reduce) return;

    let raf = 0;
    let running = false;
    let visible = true;
    let last = 0;
    const origin = performance.now();

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < FRAME_MS) return;
      last = now;
      lit.textContent = frame((startPhase + (now - origin) / PERIOD_MS) % 1);
    };
    const sync = () => {
      const should = visible && !document.hidden;
      if (should && !running) {
        running = true;
        raf = requestAnimationFrame(tick);
      } else if (!should && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(root);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={rootRef} className="tm-moon" aria-hidden="true">
      <pre className="tm-moon-limb">{limb}</pre>
      <pre ref={litRef} className="tm-moon-lit" />
      <div className="tm-moon-cap">nakshatra · lunar mansion</div>
    </div>
  );
}
