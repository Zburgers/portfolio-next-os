import type { Row, Tone } from './types';

/** Stylised "NK" monogram, drawn procedurally with half-block glyphs (original design). */
function monogram(): string[] {
  const w = 11;
  const h = 22;
  const gap = 3;
  const stroke = 1.6;
  const N: boolean[][] = [];
  const K: boolean[][] = [];
  const mid = (h - 1) / 2;
  for (let y = 0; y < h; y += 1) {
    const nRow: boolean[] = [];
    const kRow: boolean[] = [];
    const nDiag = 1.5 + (y * (w - 4)) / (h - 1);
    const d = Math.abs(y - mid);
    const kDiag = 2.5 + (d * (w - 5)) / mid;
    for (let x = 0; x < w; x += 1) {
      nRow.push(x < 3 || x >= w - 3 || Math.abs(x - nDiag) < stroke);
      kRow.push(x < 3 || (Math.abs(x - kDiag) < stroke + 0.2 && x >= 2));
    }
    N.push(nRow);
    K.push(kRow);
  }
  const lines: string[] = [];
  for (let y = 0; y < h; y += 2) {
    let line = '';
    for (const glyph of [N, K]) {
      for (let x = 0; x < w; x += 1) {
        const top = glyph[y][x];
        const bottom = glyph[y + 1][x];
        line += top && bottom ? '█' : top ? '▀' : bottom ? '▄' : ' ';
      }
      if (glyph === N) line += ' '.repeat(gap);
    }
    lines.push(line);
  }
  return lines;
}

const gradient: Tone[] = ['accent', 'accent', 'cyan', 'cyan', 'blue', 'blue', 'magenta', 'magenta', 'magenta', 'blue', 'blue'];

export function logoArt(): Row[] {
  const lines = monogram();
  const frame = `╭${'─'.repeat(lines[0].length + 2)}╮`;
  const bottom = `╰${'─'.repeat(lines[0].length + 2)}╯`;
  return [
    [{ text: frame, tone: 'dim' }],
    ...lines.map((line, i): Row => [
      { text: '│ ', tone: 'dim' },
      { text: line, tone: gradient[Math.min(i, gradient.length - 1)], bold: true },
      { text: ' │', tone: 'dim' },
    ]),
    [{ text: bottom, tone: 'dim' }],
    [{ text: ` ❯ nakshatra@next-os ${' '.repeat(Math.max(0, lines[0].length - 18))}`, tone: 'accent', bold: true }],
  ];
}

/** Tux for tuxsay. */
export const TUX: { text: string; tone: Tone }[] = [
  { text: '   .--.   ', tone: 'fg' },
  { text: '  |o_o |  ', tone: 'fg' },
  { text: '  |:_/ |  ', tone: 'yellow' },
  { text: ' //   \\ \\ ', tone: 'fg' },
  { text: '(|     | )', tone: 'fg' },
  { text: "/'\\_   _/`\\", tone: 'fg' },
  { text: '\\___)=(___/', tone: 'yellow' },
];
