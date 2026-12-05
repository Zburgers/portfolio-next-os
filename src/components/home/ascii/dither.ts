/* The image → ASCII plate behind AsciiReveal. The image is sampled once per size into a
   glyph grid (tone → ramp, ordered dither, the accent on the heaviest strikes); frames then
   only blit sprites: a develop sweep that clears the grid, or a glitch band. Like the moon
   it prints as a negative: ink where the picture is light, bare stock where it is dark, so
   a dark screenshot stays a sparse print on paper instead of a solid slab. */

import {
  BAYER4,
  RAMP,
  advanceRatio,
  buildSprites,
  clamp01,
  easeInOutCubic,
  mulberry32,
  rgba,
  type Palette,
  type Sprites,
} from './glyphs';

const L = RAMP.length;
/** Width of the scramble edge that runs ahead of the clearing front, in sweep units. */
const EDGE = 0.16;
/** Past this share of the grid the accent stops being an accent and is dropped. */
const ACCENT_MAX = 0.03;

export class DitherPlate {
  private ctx: CanvasRenderingContext2D | null;
  private sample: HTMLCanvasElement | null = null;
  private sprites: Sprites | null = null;
  private W = 0;
  private H = 0;
  private cols = 0;
  private rows = 0;
  private cw = 0;
  private ch = 0;
  private ox = 0;
  private oy = 0;
  private level = new Uint8Array(0);
  private accent = new Uint8Array(0);
  private order = new Float32Array(0);
  private backing = '';
  /** CSS size the grid was built for. */
  builtW = 0;
  builtH = 0;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d');
  }

  get ready() {
    return this.sprites !== null && this.cols > 0;
  }

  /** Rebuild the grid from the image at the box's size. False when the pixels can't be read. */
  build(img: HTMLImageElement, cssW: number, cssH: number, family: string, palette: Palette): boolean {
    const nw = img.naturalWidth;
    const nh = img.naturalHeight;
    if (!nw || !nh || cssW < 8 || cssH < 8) return false;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.max(1, Math.round(cssW * dpr));
    const H = Math.max(1, Math.round(cssH * dpr));
    const cw = Math.max(3, Math.round(Math.min(8, Math.max(4.5, cssW / 96)) * dpr));
    const ch = Math.max(5, Math.round(cw * 1.62));
    const cols = Math.max(1, Math.floor(W / cw));
    const rows = Math.max(1, Math.floor(H / ch));

    // sample with the same cover crop the <img> uses
    const s = this.sample ?? document.createElement('canvas');
    this.sample = s;
    s.width = cols;
    s.height = rows;
    const sctx = s.getContext('2d', { willReadFrequently: true });
    if (!sctx) return false;
    const box = cssW / cssH;
    let sx = 0;
    let sy = 0;
    let sw = nw;
    let sh = nh;
    if (nw / nh > box) {
      sw = nh * box;
      sx = (nw - sw) / 2;
    } else {
      sh = nw / box;
      sy = (nh - sh) / 2;
    }
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = 'high';
    sctx.clearRect(0, 0, cols, rows);
    let data: Uint8ClampedArray;
    try {
      sctx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
      data = sctx.getImageData(0, 0, cols, rows).data;
    } catch {
      return false; // tainted or undecodable
    }

    const n = cols * rows;
    const lum = new Float32Array(n);
    const hist = new Uint32Array(256);
    for (let i = 0; i < n; i++) {
      const o = i * 4;
      const v = ((0.2126 * data[o] + 0.7152 * data[o + 1] + 0.0722 * data[o + 2]) / 255) * (data[o + 3] / 255);
      lum[i] = v;
      hist[Math.min(255, (v * 255) | 0)]++;
    }
    const pct = (q: number) => {
      const target = q * n;
      let acc = 0;
      for (let i = 0; i < 256; i++) {
        acc += hist[i];
        if (acc >= target) return i / 255;
      }
      return 1;
    };
    const lo = pct(0.02);
    const hi = Math.max(lo + 0.08, pct(0.98));
    const hot = pct(0.99);

    const level = new Uint8Array(n);
    const accent = new Uint8Array(n);
    let accents = 0;
    const order = new Float32Array(n);
    const rng = mulberry32(cols * 7919 + rows);
    for (let r = 0; r < rows; r++) {
      for (let q = 0; q < cols; q++) {
        const i = r * cols + q;
        const v = Math.pow(clamp01((lum[i] - lo) / (hi - lo)), 0.9);
        let lv = Math.round(v * (L - 1) + BAYER4[(r & 3) * 4 + (q & 3)] * 0.9);
        if (lv < 0) lv = 0;
        if (lv > L - 1) lv = L - 1;
        level[i] = lv;
        if (lum[i] >= hot && v > 0.8 && lv >= 7) {
          accent[i] = 1;
          accents++;
        }
        // diagonal sweep, left to right with a little fall, plus grain
        order[i] = 0.7 * (0.78 * (q / cols) + 0.22 * (r / rows)) + rng() * 0.3;
      }
    }

    // a flat bright field would flood red: then it all stays ink
    if (accents > n * ACCENT_MAX) accent.fill(0);

    const specs = [];
    for (let set = 0; set < 2; set++) {
      const ink = set ? palette.accent : palette.ink;
      for (let i = 0; i < L; i++) {
        const a = i === 0 ? 0 : 0.2 + 0.8 * Math.pow(i / (L - 1), 0.9);
        specs.push({ glyph: RAMP[i], rgb: ink.rgb, alpha: ink.a * a });
      }
    }
    this.backing = rgba(palette.paper, 0.7);
    this.sprites = buildSprites(specs, cw, ch, cw / advanceRatio(family), family);

    this.canvas.width = W;
    this.canvas.height = H;
    this.W = W;
    this.H = H;
    this.cw = cw;
    this.ch = ch;
    this.cols = cols;
    this.rows = rows;
    this.ox = Math.floor((W - cols * cw) / 2);
    this.oy = Math.floor((H - rows * ch) / 2);
    this.level = level;
    this.accent = accent;
    this.order = order;
    this.builtW = cssW;
    this.builtH = cssH;
    return true;
  }

  clear() {
    this.ctx?.clearRect(0, 0, this.W, this.H);
  }

  /** Where the clearing front is for a develop progress, 0..1 along the sweep. */
  static front(progress: number) {
    return easeInOutCubic(clamp01(progress)) * (1 + EDGE + 0.02);
  }

  /** progress 0 = the full plate, 1 = fully developed (nothing drawn). */
  drawDevelop(progress: number) {
    const ctx = this.ctx;
    const sp = this.sprites;
    if (!ctx || !sp) return;
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, this.W, this.H);
    const front = DitherPlate.front(progress);
    const { cols, rows, cw, ch, ox, oy } = this;
    const img = sp.canvas;
    for (let r = 0; r < rows; r++) {
      const y = oy + r * ch;
      for (let q = 0; q < cols; q++) {
        const i = r * cols + q;
        const d = front - this.order[i];
        if (d > EDGE) continue; // developed
        let lv = this.level[i];
        let set = this.accent[i];
        if (d > 0) {
          // the decrypt edge
          lv = 3 + ((Math.random() * (L - 3)) | 0);
          set = Math.random() < 0.06 ? 1 : 0;
        }
        if (lv === 0) continue;
        ctx.drawImage(img, (set * L + lv) * cw, 0, cw, ch, ox + q * cw, y, cw, ch);
      }
    }
  }

  /** A band of the plate rolls down over the developed image. t 0..1. */
  drawGlitch(t: number) {
    const ctx = this.ctx;
    const sp = this.sprites;
    if (!ctx || !sp) return;
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, this.W, this.H);
    if (t >= 1) return;
    const { cols, rows, cw, ch, ox, oy } = this;
    const img = sp.canvas;
    const band = Math.max(3, Math.round(rows * 0.16));
    const half = band / 2;
    const center = -half + easeInOutCubic(t) * (rows + band);
    const r0 = Math.max(0, Math.floor(center - half));
    const r1 = Math.min(rows - 1, Math.ceil(center + half));
    ctx.fillStyle = this.backing;
    for (let r = r0; r <= r1; r++) {
      const k = 1 - Math.abs(r - center) / half;
      if (k <= 0) continue;
      const y = oy + r * ch;
      ctx.globalAlpha = k;
      ctx.fillRect(0, y, this.W, ch);
      const shift = Math.round((Math.random() - 0.5) * cw * 3 * k);
      for (let q = 0; q < cols; q++) {
        const i = r * cols + q;
        let lv = this.level[i];
        if (Math.random() < 0.1 * k) lv = 2 + ((Math.random() * (L - 2)) | 0);
        if (lv === 0) continue;
        ctx.drawImage(img, (this.accent[i] * L + lv) * cw, 0, cw, ch, ox + q * cw + shift, y, cw, ch);
      }
    }
    ctx.globalAlpha = 1;
  }
}
