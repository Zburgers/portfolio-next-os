/* Glyph sprite sheets for the ASCII canvases. Every glyph is rasterised once per
   (font, cell size, DPR); frames are then plain drawImage calls with no text shaping
   and no per-frame allocation. All sizes here are device pixels. */

/** A token resolved for canvas use: an "r, g, b" triplet plus its own alpha. */
export type Rgba = { rgb: string; a: number };

/** The print colours: ink on paper by default, light on carbon at night. */
export type Palette = { ink: Rgba; dim: Rgba; accent: Rgba; paper: Rgba; dark: boolean };

const FALLBACK: Palette = {
  ink: { rgb: '22, 27, 38', a: 1 },
  dim: { rgb: '22, 27, 38', a: 0.22 },
  accent: { rgb: '196, 42, 30', a: 1 },
  paper: { rgb: '244, 247, 244', a: 1 },
  dark: false,
};

let probe: CanvasRenderingContext2D | null | undefined;

/** Any CSS colour (oklch included) → canvas-safe sRGB, by painting it into one pixel. */
function resolveColor(value: string, fallback: Rgba): Rgba {
  const v = value.trim();
  if (!v) return fallback;
  if (probe === undefined) {
    const c = document.createElement('canvas');
    c.width = 1;
    c.height = 1;
    probe = c.getContext('2d', { willReadFrequently: true });
  }
  const ctx = probe;
  if (!ctx) return fallback;
  // an unparseable value leaves fillStyle unchanged, so start from a sentinel we can spot
  ctx.fillStyle = '#010203';
  ctx.fillStyle = v;
  if (ctx.fillStyle === '#010203' && !/^#010203$/i.test(v)) return fallback;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillRect(0, 0, 1, 1);
  const d = ctx.getImageData(0, 0, 1, 1).data;
  if (d[3] === 0) return { rgb: fallback.rgb, a: 0 };
  return { rgb: `${d[0]}, ${d[1]}, ${d[2]}`, a: d[3] / 255 };
}

/** Read the canvas tokens (--nx-canvas-ink / -dim / -accent and --nx-bg) off `el`. */
export function readPalette(el: Element): Palette {
  if (typeof document === 'undefined') return FALLBACK;
  const cs = getComputedStyle(el);
  const read = (name: string, fb: Rgba) => resolveColor(cs.getPropertyValue(name), fb);
  const paper = read('--nx-bg', FALLBACK.paper);
  const [r, g, b] = paper.rgb.split(',').map(Number);
  return {
    ink: read('--nx-canvas-ink', FALLBACK.ink),
    dim: read('--nx-canvas-dim', FALLBACK.dim),
    accent: read('--nx-canvas-accent', FALLBACK.accent),
    paper,
    dark: 0.2126 * r + 0.7152 * g + 0.0722 * b < 128,
  };
}

/** A stable key for a palette, so layouts can tell when the theme really changed. */
export const paletteKey = (p: Palette) => `${p.ink.rgb}/${p.ink.a}|${p.dim.rgb}/${p.dim.a}|${p.accent.rgb}|${p.paper.rgb}`;

export const rgba = (c: Rgba, alpha = 1) => `rgba(${c.rgb}, ${+(c.a * alpha).toFixed(4)})`;

/** Luminance ramp, dark → bright. A space is "no glyph". */
export const RAMP = ' .·:-=+*#%@';

export type Sprites = {
  canvas: HTMLCanvasElement;
  /** Cell size in device px. */
  w: number;
  h: number;
  count: number;
};

export type SpriteSpec = { glyph: string; rgb: string; alpha: number };

const cache = new Map<string, Sprites>();

/** The resolved mono stack of an element styled with `font-family: var(--nx-mono)`. */
export function monoFamily(el: Element): string {
  const family = getComputedStyle(el).fontFamily;
  return family && family.trim() ? family : 'ui-monospace, Menlo, Consolas, monospace';
}

/** Webfonts swap in after first paint; anything rasterised before that is keyed apart. */
const fontEpoch = () => (typeof document !== 'undefined' && document.fonts ? document.fonts.status : 'loaded');

let ratioCache: { key: string; ratio: number } | null = null;
/** Advance width of one mono glyph as a fraction of the font size. */
export function advanceRatio(family: string): number {
  const key = `${family}|${fontEpoch()}`;
  if (ratioCache?.key === key) return ratioCache.ratio;
  const ctx = document.createElement('canvas').getContext('2d');
  let ratio = 0.6;
  if (ctx) {
    ctx.font = `100px ${family}`;
    const w = ctx.measureText('M').width / 100;
    if (w > 0.3 && w < 1) ratio = w;
  }
  ratioCache = { key, ratio };
  return ratio;
}

export function buildSprites(specs: readonly SpriteSpec[], w: number, h: number, fontPx: number, family: string): Sprites {
  const key = `${family}|${fontEpoch()}|${w}|${h}|${fontPx}|${specs.map((s) => s.glyph + s.rgb + s.alpha.toFixed(3)).join(',')}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, w * specs.length);
  canvas.height = Math.max(1, h);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.font = `${fontPx}px ${family}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < specs.length; i++) {
      const s = specs[i];
      if (s.glyph === ' ' || s.alpha <= 0) continue;
      ctx.fillStyle = `rgba(${s.rgb}, ${s.alpha})`;
      ctx.fillText(s.glyph, i * w + w / 2, h / 2 + fontPx * 0.04);
    }
  }
  const sprites = { canvas, w, h, count: specs.length };
  if (cache.size > 24) cache.clear();
  cache.set(key, sprites);
  return sprites;
}

/** Deterministic PRNG so the sky and moon look the same on every visit. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** 4×4 Bayer matrix in [-0.5, 0.5): ordered dither, the signature texture. */
export const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
