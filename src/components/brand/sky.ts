/* Pure, deterministic sky geometry: glyph field, ASCII moon and the 27 nakshatras on its path. */

/** Deterministic PRNG so every render of a card is identical (cache-friendly, no flicker in previews). */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STAR_GLYPHS = ['·', '.', '+', '*', ':'];
const STAR_WEIGHTS = [0.46, 0.24, 0.15, 0.09, 0.06];

/**
 * Sparse ASCII star field, the hero's sky as a still. `at(col, row)` scales the chance of a
 * glyph per cell (0 clears a region, e.g. behind the moon or the headline). Deterministic.
 */
export function starfield(
  cols: number,
  rows: number,
  { seed = 27, density = 0.055, at = () => 1 }: { seed?: number; density?: number; at?: (col: number, row: number) => number } = {},
): string[] {
  const r = rng(seed);
  const lines: string[] = [];
  for (let y = 0; y < rows; y++) {
    let line = '';
    for (let x = 0; x < cols; x++) {
      const v = r();
      const g = r();
      if (v > density * at(x, y)) {
        line += ' ';
        continue;
      }
      let acc = 0;
      let k = 0;
      while (k < STAR_GLYPHS.length - 1 && g > (acc += STAR_WEIGHTS[k])) k++;
      line += STAR_GLYPHS[k];
    }
    lines.push(line);
  }
  return lines;
}

/** Points along a quadratic Bezier, evenly spaced by arc length. */
export function quadPoints(S: [number, number], C: [number, number], E: [number, number], n: number, samples = 400) {
  const xs: number[] = [], ys: number[] = [], ls: number[] = [0];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples, u = 1 - t;
    xs.push(u * u * S[0] + 2 * u * t * C[0] + t * t * E[0]);
    ys.push(u * u * S[1] + 2 * u * t * C[1] + t * t * E[1]);
    if (i) ls.push(ls[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]));
  }
  const total = ls[samples];
  const at = (f: number) => {
    const target = Math.max(0, Math.min(1, f)) * total;
    let i = 1;
    while (i < samples && ls[i] < target) i++;
    const k = (target - ls[i - 1]) / (ls[i] - ls[i - 1] || 1);
    return { x: xs[i - 1] + (xs[i] - xs[i - 1]) * k, y: ys[i - 1] + (ys[i] - ys[i - 1]) * k };
  };
  return { at, total, n, points: Array.from({ length: n }, (_, j) => at(j / (n - 1))) };
}

/** Control point so a quadratic from S to E passes through M at parameter t. */
export function quadThrough(S: [number, number], M: [number, number], E: [number, number], t = 0.64): [number, number] {
  const a = (1 - t) * (1 - t), b = t * t, k = 2 * t * (1 - t);
  return [(M[0] - a * S[0] - b * E[0]) / k, (M[1] - a * S[1] - b * E[1]) / k];
}

/** Same luminance ramp as the hero moon (src/components/home/ascii/glyphs.ts). All glyphs exist in IBM Plex Mono. */
const RAMP = ' .·:-=+*#%@';
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function hash3(x: number, y: number, z: number) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function noise3(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const x0 = lerp(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u);
  const x1 = lerp(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u);
  const x2 = lerp(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u);
  const x3 = lerp(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u);
  return lerp(lerp(x0, x1, v), lerp(x2, x3, v), w);
}

function fbm(x: number, y: number, z: number, octaves: number) {
  let amp = 0.5, freq = 1, sum = 0, norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise3(x * freq, y * freq, z * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * The homepage moon as text, for static images. A port of the hero renderer's still frame
 * (src/components/home/ascii/moon.ts): a sphere on a mono grid, Lommel-Seeliger light mixed with
 * Lambert, earthshine on the night side, procedural maria, and ordered dither (no glyph halo: at card
 * sizes it reads as a screen-door grid). Like the hero, each level is a glyph AND an alpha. Satori can't colour
 * per glyph cheaply, so cells are grouped into `bands` text layers of equal alpha.
 * The grid is square in pixels when rows = cols × cellW / cellH.
 */
export function asciiMoon(cols: number, rows: number, phase = 0.36, bands = 7) {
  const angle = phase * Math.PI * 2;
  let lx = Math.sin(angle), ly = -0.16, lz = -Math.cos(angle);
  const ln = Math.hypot(lx, ly, lz);
  lx /= ln; ly /= ln; lz /= ln;
  const LEVELS = 30;
  const top = LEVELS - 1;
  const grid: string[][] = Array.from({ length: bands }, () => Array.from({ length: rows }, () => ''));
  for (let y = 0; y < rows; y++) {
    const row: [number, string][] = [];
    for (let x = 0; x < cols; x++) {
      const dx = ((x + 0.5) / cols) * 2 - 1;
      const dy = ((y + 0.5) / rows) * 2 - 1;
      const d2 = dx * dx + dy * dy;
      const dith = (BAYER4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
      let level = 0;
      if (d2 < 1) {
        const z = Math.sqrt(1 - d2);
        const lam = dx * lx + dy * ly + z * lz;
        const edge = smooth(-0.05, 0.16, lam);
        let light = 0;
        if (edge > 0) {
          const l = Math.max(0, lam);
          const ls = Math.min(1.2, (2 * l) / (l + z + 0.06));
          light = (0.64 * ls + 0.36 * l) * edge;
        }
        // surface sampled on the sphere (slight tilt via offsets) so features wrap
        const wx = dx * 0.95 + dy * 0.31, wy = -dy * 0.95 + dx * 0.31;
        const high = fbm(wx * 2.6 + 11.3, wy * 2.6, z * 2.6, 4);
        const sea = smooth(0.5, 0.6, fbm(wx * 1.2 + 3.1, wy * 1.2 + 7.7, z * 1.2, 3));
        let albedo = 0.7 + (high - 0.5) * 0.55 - sea * 0.32 + (hash3(x, y, 7) - 0.5) * 0.07;
        albedo = Math.max(0.16, Math.min(1, albedo));
        // a touch brighter than the hero: stills are viewed small, so they need the contrast
        let v = albedo * light * 1.12 + albedo * 0.075 * (1 - edge);
        v *= smooth(1, 0.93, Math.sqrt(d2));
        level = Math.min(top, Math.floor(v * top + 0.5 + dith * 1.1));
        // the night-side limb, so the whole disc reads at a glance
        if (edge < 0.5 && d2 > 0.9) level = Math.max(level, 3);
      }
      if (level <= 0) {
        row.push([-1, ' ']);
        continue;
      }
      const v = level / top;
      const glyph = RAMP[Math.max(1, Math.round(v * (RAMP.length - 1)))];
      const alpha = 0.08 + 0.92 * Math.pow(v, 0.85);
      row.push([Math.min(bands - 1, Math.floor(alpha * bands)), glyph]);
    }
    for (let k = 0; k < bands; k++) grid[k][y] = row.map(([b, g]) => (b === k ? g : ' ')).join('');
  }
  return grid.map((lines, k) => ({ alpha: Math.min(1, (k + 0.5) / bands + 0.04), lines }));
}

export type Box = { x0: number; y0: number; x1: number; y1: number; keep: number };

export type SkyOptions = {
  width: number;
  height: number;
  /** Centre and radius in px; `cell` is the glyph advance in px (font = cell / 0.6, row = 1.32 × cell, as in the hero). */
  moon: { x: number; y: number; r: number; cell: number; phase?: number };
  /** Path start and end (can sit off-canvas); passes through the moon centre at t. */
  path: { S: [number, number]; E: [number, number]; t?: number };
  /** Regions where the glyph field thins out (keep = density multiplier). */
  quiet?: Box[];
  /** Perpendicular scatter of the 27 off the path, as a fraction of the short side (hero: 0.05). */
  jitter?: number;
  /** Glyph field font size in px (cell = 0.6 × font, row = 1.5 × font). */
  fieldFont?: number;
  fieldDensity?: number;
};

/** Lay out the sky for a canvas of width × height. */
export function skyLayout({ width, height, moon, path, quiet = [], jitter = 0.03, fieldFont = 14, fieldDensity = 0.055 }: SkyOptions) {
  // ----- field -----
  const fFont = fieldFont;
  const cw = fFont * 0.6;
  const lh = fFont * 1.5;
  const cols = Math.ceil(width / cw);
  const rows = Math.ceil(height / lh);
  const r = moon.r;
  const box = r * 2;
  const mCols = Math.round(box / moon.cell);
  const mRows = Math.round(box / (moon.cell * 1.32));
  const mFont = moon.cell / 0.6;
  const mLine = box / mRows;
  const field = starfield(cols, rows, {
    density: fieldDensity,
    at: (c, rr) => {
      const px = c * cw + cw / 2;
      const py = rr * lh + lh / 2;
      if (Math.hypot(px - moon.x, py - moon.y) < r + 20) return 0;
      for (const q of quiet) if (px > q.x0 && px < q.x1 && py > q.y0 && py < q.y1) return q.keep;
      return 1;
    },
  });

  // ----- moon -----
  const layers = asciiMoon(mCols, mRows, moon.phase ?? 0.36);

  // ----- the path and the 27 -----
  const M: [number, number] = [moon.x, moon.y];
  const C = quadThrough(path.S, M, path.E, path.t ?? 0.64);
  const q = quadPoints(path.S, C, path.E, 2);
  let fm = 0;
  let best = Infinity;
  for (let i = 0; i <= 400; i++) {
    const p = q.at(i / 400);
    const d = Math.hypot(p.x - M[0], p.y - M[1]);
    if (d < best) {
      best = d;
      fm = i / 400;
    }
  }
  const N = 27;
  const step = 1 / N;
  const jm = Math.min(N - 1, Math.floor(fm / step));
  const rand = rng(2727);
  const span = Math.min(width, height);
  const stars: { x: number; y: number; mag: number; hidden: boolean }[] = [];
  for (let j = 0; j < N; j++) {
    const f = fm + (j - jm) * step;
    const p = q.at(f);
    const p0 = q.at(f - 0.002);
    const p1 = q.at(f + 0.002);
    const tl = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1;
    const nx = -(p1.y - p0.y) / tl;
    const ny = (p1.x - p0.x) / tl;
    const off = j === jm ? 0 : (rand() - 0.5) * span * jitter;
    const x = p.x + nx * off;
    const y = p.y + ny * off;
    const mm = rand();
    const mag = j === jm ? 1 : mm > 0.78 ? 0.8 + rand() * 0.2 : 0.25 + mm * 0.45;
    const outside = f < 0 || f > 1 || x < 12 || x > width - 12 || y < 12 || y > height - 12;
    stars.push({ x, y, mag, hidden: outside || Math.hypot(x - M[0], y - M[1]) < r * 1.12 });
  }
  const line = stars.map((s, i) => `${i ? 'L' : 'M'}${s.x.toFixed(1)} ${s.y.toFixed(1)}`).join(' ');
  return {
    field: { lines: field, font: fFont, lineHeight: lh },
    moon: { x: moon.x, y: moon.y, r, box, font: mFont, lineHeight: mLine, layers },
    stars,
    line,
  };
}
