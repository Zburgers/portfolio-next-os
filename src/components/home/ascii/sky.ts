/* The ASCII sky: a sparse field of small ink marks that twinkles, a cursor lens that
   brings hidden glyphs up, click ripples, and the 27 nakshatras strung along the moon's
   path in the ribbon's second colour. Nothing glows: it is a print, not a screen.
   Everything is laid out once per resize; frames only read typed arrays. */

import {
  buildSprites,
  clamp01,
  easeInOutCubic,
  easeOutExpo,
  mulberry32,
  rgba,
  smoothstep,
  type Palette,
  type Sprites,
} from './glyphs';
import { NAKSHATRAS } from './lunar';

const NAKSHATRA_COUNT = NAKSHATRAS.length;

const STAR_GLYPHS = ['·', '.', '+', '∙', '*', ':', '✦'] as const;
const STAR_WEIGHTS = [0.42, 0.2, 0.13, 0.09, 0.07, 0.05, 0.04];
const SCRAMBLE = ['+', '×', '*', '/', '\\', '=', '-', ':', '~', '<', '>', '^'] as const;
const GLYPHS = [...STAR_GLYPHS, ...SCRAMBLE];
const SCRAMBLE_BASE = STAR_GLYPHS.length;

const RIPPLES = 4;
const RIPPLE_SPEED = 760; // css px / s
const RIPPLE_LIFE = 1.9; // s
const RIPPLE_BAND = 70; // css px
const LENS = 150; // css px

export type SkyLayout = {
  w: number;
  h: number;
  dpr: number;
  family: string;
  /** Moon centre and radius in stage css px. */
  moon: { x: number; y: number; r: number };
  /** Moon beside the copy (desktop) or stacked above it. */
  wide: boolean;
  /** Bottom of the fixed nav in css px; nothing is drawn above it. */
  top: number;
  /** Top of whatever the path must clear (the copy beside the moon, or the moon's caption
   *  when stacked), in css px. */
  copyTop: number;
  /** Nakshatra the moon is in now, or -1 before it is known. */
  current: number;
  /** Resolved canvas tokens: stars in ink, the path and its mansions in accent. */
  palette: Palette;
};

export type SkyPointer = { x: number; y: number; strength: number };

function hashCell(i: number, t: number) {
  let h = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(t, 0xc2b2ae35);
  h ^= h >>> 15;
  h = Math.imul(h, 0x27d4eb2f);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

export class SkyRenderer {
  private ctx: CanvasRenderingContext2D | null;
  private sprites: Sprites | null = null;
  private dpr = 1;
  private W = 0;
  private H = 0;
  private cell = 24; // device px
  private cols = 0;
  private rows = 0;
  private hidden = new Uint8Array(0);
  private isStar = new Uint8Array(0);
  // visible stars
  private sn = 0;
  private sIdx = new Int32Array(0);
  private sx = new Float32Array(0);
  private sy = new Float32Array(0);
  private sGlyph = new Uint8Array(0);
  private sBase = new Float32Array(0);
  private sSpeed = new Float32Array(0);
  private sPhase = new Float32Array(0);
  // moon occlusion (device px)
  private mx = 0;
  private my = 0;
  private mr = 0;
  /** Scroll hand-off: how far the moon has drifted (device px) and how present it still is. */
  private mdy = 0;
  private mpres = 1;
  // constellation (device px)
  private kx = new Float32Array(NAKSHATRA_COUNT);
  private ky = new Float32Array(NAKSHATRA_COUNT);
  private kMag = new Float32Array(NAKSHATRA_COUNT);
  private kAt = new Float32Array(NAKSHATRA_COUNT); // 0..1 position along the drawn line
  private kHidden = new Uint8Array(NAKSHATRA_COUNT);
  private kHover = new Float32Array(NAKSHATRA_COUNT);
  private kLabel: string[] = [];
  private kLen = new Float32Array(NAKSHATRA_COUNT); // cumulative polyline length
  private kTotal = 1;
  private spark: HTMLCanvasElement | null = null;
  private lineStyle = '';
  private labelStyle = '';
  private labelFont = '';
  // ripples: x, y (device px), start time
  private rip = new Float32Array(RIPPLES * 3);
  private ripOn = new Uint8Array(RIPPLES);

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d');
  }

  /** The moon drifts up and fades on scroll; occlusion follows it and closes as it goes. */
  moonShift(dyCss: number, presence: number) {
    this.mdy = dyCss * this.dpr;
    this.mpres = clamp01(presence);
  }

  hasRipples() {
    for (let i = 0; i < RIPPLES; i++) if (this.ripOn[i]) return true;
    return false;
  }

  ripple(x: number, y: number, time: number) {
    let slot = 0;
    let oldest = Infinity;
    for (let i = 0; i < RIPPLES; i++) {
      if (!this.ripOn[i]) {
        slot = i;
        break;
      }
      if (this.rip[i * 3 + 2] < oldest) {
        oldest = this.rip[i * 3 + 2];
        slot = i;
      }
    }
    this.rip[slot * 3] = x * this.dpr;
    this.rip[slot * 3 + 1] = y * this.dpr;
    this.rip[slot * 3 + 2] = time;
    this.ripOn[slot] = 1;
    // a ripple that starts on a nakshatra names it
    for (let k = 0; k < NAKSHATRA_COUNT; k++) {
      if (Math.hypot(this.kx[k] - x * this.dpr, this.ky[k] - y * this.dpr) < 30 * this.dpr) this.kHover[k] = 1.8;
    }
  }

  layout(o: SkyLayout) {
    const dpr = o.dpr;
    this.dpr = dpr;
    const W = Math.max(1, Math.round(o.w * dpr));
    const H = Math.max(1, Math.round(o.h * dpr));
    this.W = W;
    this.H = H;
    this.canvas.width = W;
    this.canvas.height = H;

    const cellCss = Math.round(Math.min(26, Math.max(18, o.w / 58)));
    const cell = Math.round(cellCss * dpr);
    this.cell = cell;
    const cols = Math.ceil(W / cell);
    const rows = Math.ceil(H / cell);
    this.cols = cols;
    this.rows = rows;

    const fontPx = Math.round(cellCss * 0.5 * dpr);
    const { ink, accent } = o.palette;
    this.sprites = buildSprites(
      GLYPHS.map((g) => ({ glyph: g, rgb: ink.rgb, alpha: ink.a })),
      cell,
      cell,
      fontPx,
      o.family,
    );
    this.lineStyle = rgba(accent, 0.55);
    this.labelStyle = rgba(ink, 0.9);
    this.labelFont = `500 ${Math.round(10 * dpr)}px ${o.family}`;
    this.buildSpark(rgba(accent));

    this.mx = o.moon.x * dpr;
    this.my = o.moon.y * dpr;
    this.mr = o.moon.r * dpr;

    // ----- the moon's path: two cubics that meet at the moon (the seam is behind the disc) -----
    // Left of the moon it runs through the band between the nav and the copy, then dives
    // into the disc; right of it, it falls away off the edge, clear of the caption.
    const w = o.w;
    const h = o.h;
    const top = o.top;
    const Mx = o.moon.x;
    const My = o.moon.y;
    const mr = o.moon.r;
    let A: number[];
    let B: number[];
    if (o.wide) {
      const yL = top + Math.max(18, (o.copyTop - top) * 0.42);
      A = [-0.08 * w, yL + 6, 0.4 * w, yL - 4, Mx - 0.1 * w, yL + 0.1 * (My - yL), Mx, My];
      const Ex = 1.08 * w;
      const Ey = My + 0.22 * h;
      B = [Mx, My, Mx + 0.45 * (Ex - Mx), My + 0.04 * h, Ex - 0.15 * (Ex - Mx), Ey - 0.06 * h, Ex, Ey];
    } else {
      // dive late and from above, so the path never clips the caption's top rule beside the moon
      const yL = top + Math.max(12, (o.copyTop - top) * 0.36);
      A = [-0.08 * w, yL, 0.3 * w, yL, Mx - 0.3 * mr, yL + 0.1 * (My - yL), Mx, My];
      const Ex = 1.1 * w;
      const Ey = My + 0.6 * mr;
      B = [Mx, My, Mx + 1.2 * mr, My + 0.1 * mr, Ex - 0.5 * mr, Ey, Ex, Ey];
    }
    const SEG = 160;
    const SAMPLES = SEG * 2;
    const ax = new Float32Array(SAMPLES + 1);
    const ay = new Float32Array(SAMPLES + 1);
    const al = new Float32Array(SAMPLES + 1);
    for (let i = 0; i <= SAMPLES; i++) {
      const c = i <= SEG ? A : B;
      const t = i <= SEG ? i / SEG : (i - SEG) / SEG;
      const u = 1 - t;
      const b0 = u * u * u;
      const b1 = 3 * u * u * t;
      const b2 = 3 * u * t * t;
      const b3 = t * t * t;
      ax[i] = b0 * c[0] + b1 * c[2] + b2 * c[4] + b3 * c[6];
      ay[i] = b0 * c[1] + b1 * c[3] + b2 * c[5] + b3 * c[7];
      if (i) al[i] = al[i - 1] + Math.hypot(ax[i] - ax[i - 1], ay[i] - ay[i - 1]);
    }
    const total = al[SAMPLES];
    const sM = al[SEG];
    /** Point and unit normal at arc length s; past either end it carries on along the end tangent. */
    const at = (s: number): [number, number, number, number] => {
      let i: number;
      let f: number;
      if (s <= 0) {
        i = 1;
        f = s / (al[1] || 1);
      } else if (s >= total) {
        i = SAMPLES;
        f = 1 + (s - total) / (al[SAMPLES] - al[SAMPLES - 1] || 1);
      } else {
        i = 1;
        while (i < SAMPLES && al[i] < s) i++;
        f = (s - al[i - 1]) / (al[i] - al[i - 1] || 1);
      }
      const dx = ax[i] - ax[i - 1];
      const dy = ay[i] - ay[i - 1];
      const len = Math.hypot(dx, dy) || 1;
      return [ax[i - 1] + dx * f, ay[i - 1] + dy * f, -dy / len, dx / len];
    };
    // the 27 mansions are equal arcs, so the points are evenly spaced, counted out from the
    // moon's own mansion; those that fall off the stage simply aren't drawn
    const N = NAKSHATRA_COUNT;
    const gap = Math.min(72, Math.max(38, 0.046 * w));
    const jm = Math.max(0, Math.min(N - 1, Math.round(sM / gap)));
    const rng = mulberry32(2727);
    const span = Math.min(w, h);
    for (let j = 0; j < N; j++) {
      const [x, y, nx, ny] = at(sM + (j - jm) * gap);
      let off = j === jm ? 0 : (rng() - 0.5) * span * 0.04;
      // left of the moon the path runs above the copy: points may lift, never sink into it
      if (j < jm) off = -Math.abs(off) * 0.7;
      const X = x + nx * off;
      const Y = y + ny * off;
      this.kx[j] = X * dpr;
      this.ky[j] = Y * dpr;
      const m = rng();
      this.kMag[j] = j === jm ? 1 : m > 0.78 ? 0.8 + rng() * 0.2 : 0.25 + m * 0.45;
      this.kHidden[j] = X < -8 || X > w + 8 || Y < top + 6 || Y > h ? 1 : 0;
      const idx = o.current >= 0 ? (o.current + j - jm + N * 2) % N : j;
      this.kLabel[j] = `${NAKSHATRAS[idx].toUpperCase()}  ${String(idx + 1).padStart(2, '0')}/27`;
    }
    let acc = 0;
    this.kLen[0] = 0;
    for (let j = 1; j < N; j++) {
      acc += Math.hypot(this.kx[j] - this.kx[j - 1], this.ky[j] - this.ky[j - 1]);
      this.kLen[j] = acc;
    }
    this.kTotal = acc || 1;
    for (let j = 0; j < N; j++) this.kAt[j] = this.kLen[j] / this.kTotal;

    // ----- the field: denser along the path, clear of the moon -----
    const cells = cols * rows;
    const hidden = new Uint8Array(cells);
    const isStar = new Uint8Array(cells);
    const sIdx: number[] = [];
    const srng = mulberry32(108);
    const pathStride = 6;
    for (let r = 0; r < rows; r++) {
      for (let q = 0; q < cols; q++) {
        const i = r * cols + q;
        const X = (q + 0.5) * cellCss;
        const Y = (r + 0.5) * cellCss;
        hidden[i] = srng() < 0.8 ? 0 : 1; // '·' or '.'
        let dPath = Infinity;
        for (let s = 0; s <= SAMPLES; s += pathStride) {
          const d = (ax[s] - X) * (ax[s] - X) + (ay[s] - Y) * (ay[s] - Y);
          if (d < dPath) dPath = d;
        }
        const band = Math.exp(-dPath / (span * span * 0.018));
        const density = 0.045 + 0.11 * band;
        if (srng() < density) {
          isStar[i] = 1;
          sIdx.push(i);
        }
      }
    }
    this.hidden = hidden;
    this.isStar = isStar;
    const sn = sIdx.length;
    this.sn = sn;
    this.sIdx = Int32Array.from(sIdx);
    this.sx = new Float32Array(sn);
    this.sy = new Float32Array(sn);
    this.sGlyph = new Uint8Array(sn);
    this.sBase = new Float32Array(sn);
    this.sSpeed = new Float32Array(sn);
    this.sPhase = new Float32Array(sn);
    for (let s = 0; s < sn; s++) {
      const i = sIdx[s];
      this.sx[s] = (i % cols) * cell;
      this.sy[s] = Math.floor(i / cols) * cell;
      let roll = srng();
      let g = 0;
      while (g < STAR_WEIGHTS.length - 1 && roll > STAR_WEIGHTS[g]) roll -= STAR_WEIGHTS[g++];
      this.sGlyph[s] = g;
      const bright = Math.pow(srng(), 2.2);
      this.sBase[s] = 0.07 + bright * 0.3 + (g >= 4 ? 0.06 : 0);
      this.sSpeed[s] = 0.25 + srng() * 0.9;
      this.sPhase[s] = srng() * Math.PI * 2;
    }
  }

  /** The mansion mark: a four-point star, solid in the accent. */
  private buildSpark(fill: string) {
    const s = Math.round(48 * this.dpr);
    const canvas = document.createElement('canvas');
    canvas.width = s;
    canvas.height = s;
    this.spark = canvas;
    const g = canvas.getContext('2d');
    if (!g) return;
    const c = s / 2;
    const r = s * 0.075;
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(c, 0);
    g.lineTo(c + r, c - r);
    g.lineTo(s, c);
    g.lineTo(c + r, c + r);
    g.lineTo(c, s);
    g.lineTo(c - r, c + r);
    g.lineTo(0, c);
    g.lineTo(c - r, c - r);
    g.closePath();
    g.fill();
  }

  /**
   * @param time    seconds since the hero mounted
   * @param pointer lens position (css px) and strength 0..1
   * @param still   reduced motion: no twinkle, no lens, everything settled
   */
  draw(time: number, pointer: SkyPointer, still = false) {
    const ctx = this.ctx;
    const sp = this.sprites;
    if (!ctx || !sp) return;
    const dpr = this.dpr;
    const cell = this.cell;
    const img = sp.canvas;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.W, this.H);

    const lensOn = !still && pointer.strength > 0.01;
    const lx = pointer.x * dpr;
    const ly = pointer.y * dpr;
    const lensR = LENS * dpr;
    const lensR2 = lensR * lensR;
    const tick = Math.floor(time * 7);
    const field = still ? 1 : easeOutExpo(clamp01(time / 1.6));
    // moon occlusion, following the scroll drift and closing as the moon fades
    const mx = this.mx;
    const my = this.my + this.mdy;
    const occ = this.mr * 1.08 * smoothstep(0.1, 0.7, this.mpres);
    const occ2 = occ * occ;

    // ripple bookkeeping
    const band = RIPPLE_BAND * dpr;
    let anyRipple = false;
    for (let k = 0; k < RIPPLES; k++) {
      if (!this.ripOn[k]) continue;
      if (time - this.rip[k * 3 + 2] > RIPPLE_LIFE) this.ripOn[k] = 0;
      else anyRipple = true;
    }

    // ----- stars -----
    for (let s = 0; s < this.sn; s++) {
      const x = this.sx[s];
      const y = this.sy[s];
      const odx = x + cell / 2 - mx;
      const ody = y + cell / 2 - my;
      if (odx * odx + ody * ody < occ2) continue;
      let alpha = still ? this.sBase[s] : this.sBase[s] * (0.55 + 0.45 * Math.sin(time * this.sSpeed[s] + this.sPhase[s]));
      let glyph = this.sGlyph[s];
      let ox = 0;
      let oy = 0;
      if (lensOn) {
        const dx = x + cell / 2 - lx;
        const dy = y + cell / 2 - ly;
        const d2 = dx * dx + dy * dy;
        if (d2 < lensR2) {
          const k = 1 - Math.sqrt(d2) / lensR;
          alpha += k * k * 0.55 * pointer.strength;
          if (hashCell(this.sIdx[s], tick) < k * 0.12) glyph = SCRAMBLE_BASE + ((hashCell(this.sIdx[s], tick + 1) * SCRAMBLE.length) | 0);
        }
      }
      if (anyRipple) {
        for (let k = 0; k < RIPPLES; k++) {
          if (!this.ripOn[k]) continue;
          const age = time - this.rip[k * 3 + 2];
          const dx = x + cell / 2 - this.rip[k * 3];
          const dy = y + cell / 2 - this.rip[k * 3 + 1];
          const d = Math.sqrt(dx * dx + dy * dy) || 1;
          const q = 1 - Math.abs(d - age * RIPPLE_SPEED * dpr) / band;
          if (q > 0) {
            const e = q * q * (1 - age / RIPPLE_LIFE);
            alpha += e * 0.6;
            ox += (dx / d) * e * 7 * dpr;
            oy += (dy / d) * e * 7 * dpr;
          }
        }
      }
      alpha *= field;
      if (alpha <= 0.01) continue;
      ctx.globalAlpha = alpha > 1 ? 1 : alpha;
      ctx.drawImage(img, glyph * cell, 0, cell, cell, x + ox, y + oy, cell, cell);
    }

    // ----- the lens: hidden glyphs surface around the pointer -----
    if (lensOn) {
      const c0 = Math.max(0, Math.floor((lx - lensR) / cell));
      const c1 = Math.min(this.cols - 1, Math.floor((lx + lensR) / cell));
      const r0 = Math.max(0, Math.floor((ly - lensR) / cell));
      const r1 = Math.min(this.rows - 1, Math.floor((ly + lensR) / cell));
      for (let r = r0; r <= r1; r++) {
        for (let q = c0; q <= c1; q++) {
          const i = r * this.cols + q;
          if (this.isStar[i]) continue;
          const x = q * cell;
          const y = r * cell;
          const dx = x + cell / 2 - lx;
          const dy = y + cell / 2 - ly;
          const d2 = dx * dx + dy * dy;
          if (d2 >= lensR2) continue;
          const mdx = x + cell / 2 - mx;
          const mdy = y + cell / 2 - my;
          if (mdx * mdx + mdy * mdy < occ2) continue;
          const k = 1 - Math.sqrt(d2) / lensR;
          let glyph = this.hidden[i];
          if (hashCell(i, tick) < k * 0.1) glyph = SCRAMBLE_BASE + ((hashCell(i, tick + 3) * SCRAMBLE.length) | 0);
          ctx.globalAlpha = k * k * 0.32 * pointer.strength;
          ctx.drawImage(img, glyph * cell, 0, cell, cell, x, y, cell, cell);
        }
      }
    }

    // ----- ripples: a ring of glyphs rolls through the hidden grid -----
    if (anyRipple) {
      for (let k = 0; k < RIPPLES; k++) {
        if (!this.ripOn[k]) continue;
        const age = time - this.rip[k * 3 + 2];
        const rx = this.rip[k * 3];
        const ry = this.rip[k * 3 + 1];
        const rad = age * RIPPLE_SPEED * dpr;
        const life = 1 - age / RIPPLE_LIFE;
        const outer = rad + band;
        const c0 = Math.max(0, Math.floor((rx - outer) / cell));
        const c1 = Math.min(this.cols - 1, Math.floor((rx + outer) / cell));
        const r0 = Math.max(0, Math.floor((ry - outer) / cell));
        const r1 = Math.min(this.rows - 1, Math.floor((ry + outer) / cell));
        const inner = Math.max(0, rad - band);
        for (let r = r0; r <= r1; r++) {
          for (let q = c0; q <= c1; q++) {
            const i = r * this.cols + q;
            if (this.isStar[i]) continue;
            const x = q * cell;
            const y = r * cell;
            const dx = x + cell / 2 - rx;
            const dy = y + cell / 2 - ry;
            const d2 = dx * dx + dy * dy;
            if (d2 < inner * inner || d2 > outer * outer) continue;
            const mdx = x + cell / 2 - mx;
            const mdy = y + cell / 2 - my;
            if (mdx * mdx + mdy * mdy < occ2) continue;
            const qv = 1 - Math.abs(Math.sqrt(d2) - rad) / band;
            if (qv <= 0) continue;
            const glyph = qv > 0.7 ? SCRAMBLE_BASE + ((hashCell(i, tick) * SCRAMBLE.length) | 0) : this.hidden[i];
            ctx.globalAlpha = qv * qv * life * 0.4;
            ctx.drawImage(img, glyph * cell, 0, cell, cell, x, y, cell, cell);
          }
        }
      }
    }

    this.drawConstellation(time, pointer, still, mx, my, occ);
    ctx.globalAlpha = 1;
  }

  private drawConstellation(time: number, pointer: SkyPointer, still: boolean, mx: number, my: number, occ: number) {
    const ctx = this.ctx;
    if (!ctx || !this.spark) return;
    const dpr = this.dpr;
    const N = NAKSHATRA_COUNT;
    const progress = still ? 1 : easeInOutCubic(clamp01((time - 0.35) / 2.8));

    // line, clipped around the moon (it occults the path)
    if (progress > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, this.W, this.H);
      if (occ > 1) {
        ctx.moveTo(mx + occ * 0.98, my);
        ctx.arc(mx, my, occ * 0.98, 0, Math.PI * 2);
      }
      ctx.clip('evenodd');
      ctx.globalAlpha = 1;
      // a dotted rule, as the printer would strike it
      ctx.strokeStyle = this.lineStyle;
      ctx.lineWidth = Math.max(1, dpr * 0.9);
      ctx.setLineDash([2 * dpr, 3 * dpr]);
      ctx.beginPath();
      ctx.moveTo(this.kx[0], this.ky[0]);
      const reach = progress * this.kTotal;
      for (let j = 1; j < N; j++) {
        if (this.kLen[j] <= reach) ctx.lineTo(this.kx[j], this.ky[j]);
        else {
          const seg = this.kLen[j] - this.kLen[j - 1] || 1;
          const f = (reach - this.kLen[j - 1]) / seg;
          ctx.lineTo(this.kx[j - 1] + (this.kx[j] - this.kx[j - 1]) * f, this.ky[j - 1] + (this.ky[j] - this.ky[j - 1]) * f);
          break;
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    const px = pointer.x * dpr;
    const py = pointer.y * dpr;
    const hoverR = 34 * dpr;
    ctx.font = this.labelFont;
    ctx.textBaseline = 'middle';
    for (let j = 0; j < N; j++) {
      if (this.kHidden[j]) continue;
      const x = this.kx[j];
      const y = this.ky[j];
      if (occ > 1 && Math.hypot(x - mx, y - my) < occ * 1.04) continue;
      const born = still ? 1 : easeOutExpo(clamp01((progress - this.kAt[j]) * 9 + (progress >= 1 ? 1 : 0)));
      if (born <= 0) continue;
      const mag = this.kMag[j];
      const tw = still ? 1 : 0.82 + 0.18 * Math.sin(time * 0.9 + j * 1.7);
      // hover: name the mansion
      const near = pointer.strength > 0.01 && Math.hypot(x - px, y - py) < hoverR;
      const target = near ? 1 : 0;
      const hv = this.kHover[j];
      this.kHover[j] = still ? 0 : hv > 1 ? hv - 0.012 : hv + (target - hv) * 0.12;
      const hover = Math.min(1, this.kHover[j]);
      const size = (mag > 0.75 ? 8 + 5 * mag : 4 + 3 * mag) * dpr * (0.4 + 0.6 * born) * (1 + hover * 0.4);
      ctx.globalAlpha = Math.min(1, (0.55 + 0.45 * mag) * tw + hover * 0.3) * born;
      ctx.drawImage(this.spark, x - size / 2, y - size / 2, size, size);
      if (hover > 0.02) {
        ctx.globalAlpha = hover;
        ctx.fillStyle = this.labelStyle;
        const right = x < this.W * 0.72;
        ctx.textAlign = right ? 'left' : 'right';
        ctx.fillText(this.kLabel[j], x + (right ? 14 : -14) * dpr, y - 12 * dpr);
      }
    }
    ctx.textAlign = 'left';
  }
}
