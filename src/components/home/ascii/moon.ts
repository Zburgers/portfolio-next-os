/* The ASCII moon, printed the way an IBM 1403 printed one: ink glyphs on paper, the
   denser and darker the brighter the surface, the night side left as bare paper with a
   trace of earthshine. A sphere sampled on a mono glyph grid: per-cell geometry is
   precomputed on layout, so a frame is one texture lookup, one dot product and one
   drawImage per cell. Lighting is Lommel–Seeliger (why the real full moon looks flat
   rather than like a shaded ball) mixed with a little Lambert. */

import { BAYER4, RAMP, advanceRatio, buildSprites, mulberry32, smoothstep, type Palette, type Sprites } from './glyphs';

export type Vec3 = { x: number; y: number; z: number };

const TEX_W = 256; // power of two: longitude wraps with a mask
const TEX_H = 128;
const LEVELS = 30;
/** Disk radius as a fraction of the canvas; the rest is margin for the rim. */
export const MOON_RADIUS = 0.4;

/* ---------- procedural surface (built once per page) ---------- */

function hash3(x: number, y: number, z: number) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function noise3(x: number, y: number, z: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const xf = x - xi;
  const yf = y - yi;
  const zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const w = zf * zf * (3 - 2 * zf);
  const a = hash3(xi, yi, zi);
  const b = hash3(xi + 1, yi, zi);
  const c = hash3(xi, yi + 1, zi);
  const d = hash3(xi + 1, yi + 1, zi);
  const e = hash3(xi, yi, zi + 1);
  const f = hash3(xi + 1, yi, zi + 1);
  const g = hash3(xi, yi + 1, zi + 1);
  const h = hash3(xi + 1, yi + 1, zi + 1);
  const x0 = a + (b - a) * u;
  const x1 = c + (d - c) * u;
  const x2 = e + (f - e) * u;
  const x3 = g + (h - g) * u;
  const y0 = x0 + (x1 - x0) * v;
  const y1 = x2 + (x3 - x2) * v;
  return y0 + (y1 - y0) * w;
}

function fbm(x: number, y: number, z: number, octaves: number) {
  let amp = 0.5;
  let freq = 1;
  let sum = 0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise3(x * freq, y * freq, z * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

let surface: Float32Array | null = null;

/** Equirectangular albedo map: highlands, dark maria, craters with bright rims. */
function moonSurface(): Float32Array {
  if (surface) return surface;
  const tex = new Float32Array(TEX_W * TEX_H);
  const rng = mulberry32(27);
  const CR = 72;
  const cx = new Float32Array(CR);
  const cy = new Float32Array(CR);
  const cz = new Float32Array(CR);
  const cr = new Float32Array(CR);
  const cDepth = new Float32Array(CR);
  const cReach = new Float32Array(CR);
  for (let k = 0; k < CR; k++) {
    const z = rng() * 2 - 1;
    const t = rng() * Math.PI * 2;
    const s = Math.sqrt(1 - z * z);
    cx[k] = s * Math.cos(t);
    cy[k] = z;
    cz[k] = s * Math.sin(t);
    cr[k] = 0.03 + Math.pow(rng(), 2.4) * 0.25;
    cDepth[k] = 0.55 + rng() * 0.45;
    cReach[k] = Math.cos(Math.min(Math.PI, cr[k] * 1.3));
  }
  for (let j = 0; j < TEX_H; j++) {
    const lat = ((j + 0.5) / TEX_H) * Math.PI - Math.PI / 2;
    const cl = Math.cos(lat);
    const sl = Math.sin(lat);
    for (let i = 0; i < TEX_W; i++) {
      const lon = ((i + 0.5) / TEX_W) * Math.PI * 2 - Math.PI;
      const x = cl * Math.sin(lon);
      const y = sl;
      const z = cl * Math.cos(lon);
      const high = fbm(x * 2.6 + 11.3, y * 2.6, z * 2.6, 4);
      const sea = smoothstep(0.5, 0.6, fbm(x * 1.2 + 3.1, y * 1.2 + 7.7, z * 1.2, 3));
      let a = 0.7 + (high - 0.5) * 0.55 - sea * 0.32;
      for (let k = 0; k < CR; k++) {
        const dot = x * cx[k] + y * cy[k] + z * cz[k];
        if (dot < cReach[k]) continue;
        const u = Math.acos(dot > 1 ? 1 : dot) / cr[k];
        if (u < 1) a -= cDepth[k] * 0.24 * (1 - u * u);
        const rim = 1 - Math.abs(u - 1) / 0.28;
        if (rim > 0) a += cDepth[k] * 0.16 * rim * rim;
      }
      a += (hash3(i, j, 7) - 0.5) * 0.07;
      tex[j * TEX_W + i] = a < 0.16 ? 0.16 : a > 1 ? 1 : a;
    }
  }
  surface = tex;
  return tex;
}

/* ---------- renderer ---------- */

export class MoonRenderer {
  private ctx: CanvasRenderingContext2D | null;
  private sprites: Sprites | null = null;
  private size = 0;
  // disk cells
  private n = 0;
  private px = new Float32Array(0);
  private py = new Float32Array(0);
  private nx = new Float32Array(0);
  private ny = new Float32Array(0);
  private nz = new Float32Array(0);
  private tu = new Float32Array(0);
  private trow = new Int32Array(0);
  private rim = new Float32Array(0);
  private reveal = new Float32Array(0);
  private dith = new Float32Array(0);
  /** Print tuning: how hard the lit side strikes, and how much earthshine marks the sheet. */
  private strike = 1;
  private ashK = 1;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d');
  }

  layout(cssSize: number, dpr: number, family: string, palette: Palette) {
    const size = Math.max(1, Math.round(cssSize * dpr));
    this.size = size;
    this.canvas.width = size;
    this.canvas.height = size;
    moonSurface(); // build the surface up front, not on the first frame

    const ratio = advanceRatio(family);
    // a small moon on a dense screen takes a finer grid, so a thin crescent is still a few cells wide
    const cellCss = Math.min(8.5, Math.max(dpr >= 1.75 ? 3.6 : 4.4, cssSize / 64));
    const cw = Math.max(3, Math.round(cellCss * dpr));
    const ch = Math.max(4, Math.round(cw * 1.32));
    const fontPx = cw / ratio;
    // one ink, struck harder as the level rises: the lit limb prints solid, the earthshine
    // side barely marks the sheet
    const { rgb, a } = palette.ink;
    // ink on paper needs a firmer strike to read as light, and the night side stays mostly
    // bare sheet; on the night stock the glyphs are light already and earthshine can show
    this.strike = palette.dark ? 1 : 1.24;
    this.ashK = palette.dark ? 0.8 : 0.28;
    const specs = [];
    for (let i = 0; i < LEVELS; i++) {
      const v = i / (LEVELS - 1);
      const g = i === 0 ? ' ' : RAMP[Math.max(1, Math.round(v * (RAMP.length - 1)))];
      specs.push({ glyph: g, rgb, alpha: i === 0 ? 0 : a * (0.08 + 0.92 * Math.pow(v, 0.85)) });
    }
    this.sprites = buildSprites(specs, cw, ch, fontPx, family);

    const cols = Math.floor(size / cw);
    const rows = Math.floor(size / ch);
    const x0 = (size - cols * cw) / 2;
    const y0 = (size - rows * ch) / 2;
    const R = size * MOON_RADIUS;
    const c = size / 2;

    // axis tilt so the surface drifts on a slight diagonal
    const tz = -0.32;
    const tx = 0.22;
    const czr = Math.cos(tz);
    const szr = Math.sin(tz);
    const cxr = Math.cos(tx);
    const sxr = Math.sin(tx);

    const cap = cols * rows;
    const px = new Float32Array(cap);
    const py = new Float32Array(cap);
    const nx = new Float32Array(cap);
    const ny = new Float32Array(cap);
    const nz = new Float32Array(cap);
    const tu = new Float32Array(cap);
    const trow = new Int32Array(cap);
    const rim = new Float32Array(cap);
    const reveal = new Float32Array(cap);
    const dith = new Float32Array(cap);
    const rng = mulberry32(9);
    let n = 0;
    for (let r = 0; r < rows; r++) {
      for (let q = 0; q < cols; q++) {
        const X = x0 + (q + 0.5) * cw;
        const Y = y0 + (r + 0.5) * ch;
        const dx = (X - c) / R;
        const dy = (Y - c) / R;
        const d2 = dx * dx + dy * dy;
        if (d2 < 1) {
          const z = Math.sqrt(1 - d2);
          px[n] = Math.round(X - cw / 2);
          py[n] = Math.round(Y - ch / 2);
          nx[n] = dx;
          ny[n] = dy;
          nz[n] = z;
          // world frame (y up), then tilt
          const wx = dx;
          const wy = -dy;
          const ax = wx * czr - wy * szr;
          const ay = wx * szr + wy * czr;
          const by = ay * cxr - z * sxr;
          const bz = ay * sxr + z * cxr;
          const lat = Math.asin(Math.max(-1, Math.min(1, by)));
          const lon = Math.atan2(ax, bz);
          const row = Math.min(TEX_H - 1, Math.max(0, Math.floor(((lat + Math.PI / 2) / Math.PI) * TEX_H)));
          trow[n] = row * TEX_W;
          tu[n] = ((lon + Math.PI) / (Math.PI * 2)) * TEX_W;
          rim[n] = smoothstep(1.03, 0.94, Math.sqrt(d2));
          reveal[n] = 0.1 + rng() * 0.8 + (1 - z) * 0.35;
          dith[n] = BAYER4[(r & 3) * 4 + (q & 3)];
          n++;
        }
      }
    }
    this.n = n;
    this.px = px;
    this.py = py;
    this.nx = nx;
    this.ny = ny;
    this.nz = nz;
    this.tu = tu;
    this.trow = trow;
    this.rim = rim;
    this.reveal = reveal;
    this.dith = dith;
  }

  /**
   * @param time    seconds, drives the slow rotation
   * @param L       unit light vector, screen space (x right, y down, z toward viewer)
   * @param intro   seconds since the moon started decrypting in (Infinity = settled)
   * @returns true while the intro is still resolving
   */
  draw(time: number, L: Vec3, intro: number): boolean {
    const ctx = this.ctx;
    const sp = this.sprites;
    if (!ctx || !sp) return false;
    const tex = moonSurface();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.size, this.size);
    const img = sp.canvas;
    const sw = sp.w;
    const sh = sp.h;
    const top = LEVELS - 1;
    const shift = (time * TEX_W) / 150; // one revolution every 150 s
    const { x: Lx, y: Ly, z: Lz } = L;
    // a thin phase reads brighter (the crescent is all limb) and the night side picks up
    // earthshine, which is strongest when the moon is new, as it is in the real sky
    const thin = Lz < 0 ? -Lz : 0;
    const gain = 0.98 * this.strike * (1 + thin * Math.sqrt(thin));
    const ash = (0.07 + 0.07 * thin) * this.ashK;
    let resolving = false;

    for (let i = 0; i < this.n; i++) {
      let level: number;
      const local = intro - this.reveal[i];
      if (local < 0) {
        resolving = true;
        if (local < -0.4) continue;
        // decrypt: noise glyphs before the real value lands
        level = 1 + ((Math.random() * Math.random() * (top - 1)) | 0);
      } else {
        const nzv = this.nz[i];
        const lam = this.nx[i] * Lx + this.ny[i] * Ly + nzv * Lz;
        const edge = smoothstep(-0.05, 0.16, lam);
        let light = 0;
        if (edge > 0) {
          const l = lam > 0 ? lam : 0;
          let ls = (2 * l) / (l + nzv + 0.06);
          if (ls > 1.2) ls = 1.2;
          light = (0.64 * ls + 0.36 * l) * edge;
        }
        const u = this.tu[i] + shift;
        const ui = Math.floor(u);
        const f = u - ui;
        const row = this.trow[i];
        const a0 = tex[row + (ui & (TEX_W - 1))];
        const a1 = tex[row + ((ui + 1) & (TEX_W - 1))];
        const albedo = a0 + (a1 - a0) * f;
        let v = albedo * light * gain + albedo * ash * (1 - edge);
        v *= this.rim[i];
        level = (v * top + 0.5 + this.dith[i] * 1.1) | 0;
        if (level <= 0) continue;
        if (level > top) level = top;
      }
      ctx.drawImage(img, level * sw, 0, sw, sh, this.px[i], this.py[i], sw, sh);
    }
    return resolving;
  }
}
