// node docs/brand/build/banners.mjs [x|linkedin|github|all] [outDir=public/brand]
// Requires Node 22+ and the project's Playwright Chromium.
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { BRAND, MARK_PATH, MARK_VIEWBOX } from '../../../src/components/brand/geometry.ts';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const fontUrl = (file) => pathToFileURL(join(root, 'src/app/fonts', file)).href;

const row = 24;
const rail = 36;

const css = `
  @font-face {
    font-family: 'Archivo Expanded';
    src: url('${fontUrl('ArchivoExpanded-Bold.ttf')}');
    font-weight: 700;
  }
  @font-face {
    font-family: 'IBM Plex Mono';
    src: url('${fontUrl('IBMPlexMono-Medium.ttf')}');
    font-weight: 500;
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: transparent; }
  .card {
    position: relative;
    overflow: hidden;
    background: ${BRAND.paper};
    color: ${BRAND.ink};
    font-family: 'IBM Plex Mono', monospace;
    font-weight: 500;
  }
  .card > svg { position: absolute; inset: 0; }
  .content { position: relative; }
  .label {
    color: ${BRAND.inkSecondary};
    font-size: 17px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .label + .label { margin-top: 5px; font-size: 15px; }
  .headline {
    margin-top: 19px;
    font-family: 'Archivo Expanded', sans-serif;
    font-weight: 700;
    line-height: 0.98;
    letter-spacing: -0.035em;
  }
  .headline span { color: ${BRAND.accent}; }
  .footer {
    display: flex;
    align-items: center;
    gap: 15px;
    margin-top: 22px;
    font-size: 19px;
  }
  .footer::after {
    content: '';
    flex: 1;
    border-top: 1px dashed ${BRAND.ink};
    opacity: 0.42;
  }
`;

const star = (color) => `<path d="${MARK_PATH}" fill="${color}"/>`;
const squareSvg = (viewBox, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">\n${body}\n</svg>\n`;

function paperStock(width, height, markX, markY, markSize) {
  const band = row * 3;
  const bands = Array.from({ length: Math.floor((height + band - 1) / (band * 2)) }, (_, index) =>
    `<rect x="${rail}" y="${(index * 2 + 1) * band}" width="${width - rail * 2}" height="${band}" fill="${BRAND.bar}"/>`,
  );
  const rails = [rail, width - rail].map((x) =>
    `<path d="M${x} 0V${height}" stroke="${BRAND.hole}"/>`,
  );
  const holes = [rail / 2, width - rail / 2].flatMap((x) =>
    Array.from({ length: Math.floor(height / row) }, (_, index) =>
      `<circle cx="${x}" cy="${row * (index + 0.5)}" r="4.5" fill="${BRAND.hole}"/>`,
    ),
  );
  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-hidden="true">
    ${[...bands, ...rails, ...holes].join('\n')}
    <g transform="translate(${markX - markSize / 2} ${markY - markSize / 2}) scale(${markSize / 24})">
      ${star(BRAND.accent)}
    </g>
  </svg>`;
}

// X and LinkedIn reserve the lower-left for the profile photo. GitHub renders at 2×.
const banners = {
  x: { width: 1500, height: 500, left: 436, top: 109, textWidth: 796, headline: 69, markX: 1340, markY: 247, markSize: 134 },
  linkedin: { width: 1584, height: 396, left: 496, top: 67, textWidth: 760, headline: 64, markX: 1400, markY: 196, markSize: 118 },
  github: { width: 1280, height: 420, left: 72, top: 71, textWidth: 774, headline: 72, markX: 1055, markY: 210, markSize: 174, scale: 2 },
};

function bannerHtml({ width, height, left, top, textWidth, headline, markX, markY, markSize }) {
  return `<div class="card" style="width:${width}px;height:${height}px">
    ${paperStock(width, height, markX, markY, markSize)}
    <div class="content" style="margin-left:${left}px;padding-top:${top}px;width:${textWidth}px">
      <div class="label">Nakshatra Kundlas</div>
      <div class="label">Full-stack, systems &amp; AI engineer</div>
      <div class="headline" style="font-size:${headline}px">I build the parts<br>that <span>keep working.</span></div>
      <div class="footer">builtbynaki.tech</div>
    </div>
  </div>`;
}

function avatarSvg() {
  const center = 512;
  const ring = 390;
  const dots = Array.from({ length: 27 }, (_, index) => {
    const angle = (index * 2 * Math.PI) / 27 - Math.PI / 2;
    const x = (center + ring * Math.cos(angle)).toFixed(2);
    const y = (center + ring * Math.sin(angle)).toFixed(2);
    return `<circle cx="${x}" cy="${y}" r="${index === 0 ? 16 : 11}" fill="${index === 0 ? BRAND.accent : BRAND.inkTertiary}"/>`;
  });
  return squareSvg('0 0 1024 1024', [
    `<rect width="1024" height="1024" fill="${BRAND.paper}"/>`,
    `<path d="M0 256H1024V384H0ZM0 512H1024V640H0ZM0 768H1024V896H0Z" fill="${BRAND.bar}"/>`,
    ...dots,
    `<g transform="translate(212 212) scale(25)">${star(BRAND.accent)}</g>`,
  ].join('\n'));
}

const which = process.argv[2] || 'all';
const outDir = resolve(process.argv[3] || join(root, 'public/brand'));
if (which !== 'all' && !Object.hasOwn(banners, which)) {
  throw new Error('Select x, linkedin, github or all.');
}

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
try {
  for (const name of which === 'all' ? Object.keys(banners) : [which]) {
    const banner = banners[name];
    const { width, height, scale = 1 } = banner;
    const filename = `${name}-banner.png`;
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
    // A file origin gives Chromium access to the vendored fonts without a server.
    await page.goto(pathToFileURL(import.meta.filename).href);
    await page.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style>${bannerHtml(banner)}`);
    const fontStatus = await page.evaluate(async () => {
      const fonts = await Promise.all([
        document.fonts.load('700 32px "Archivo Expanded"'),
        document.fonts.load('500 16px "IBM Plex Mono"'),
      ]);
      return fonts.every((faces) => faces.some(({ status }) => status === 'loaded'));
    });
    if (!fontStatus) throw new Error(`Brand fonts failed to load for ${name}.`);
    await page.screenshot({ path: join(outDir, filename) });
    await page.close();
    console.log('wrote', join(outDir, filename));
  }

  if (which === 'all') {
    const mark = squareSvg(MARK_VIEWBOX, star(BRAND.accent));
    const avatar = avatarSvg();
    await Promise.all([
      writeFile(join(outDir, 'mark.svg'), mark),
      writeFile(join(outDir, 'mark-ink.svg'), squareSvg(MARK_VIEWBOX, star(BRAND.ink))),
      // Keep the existing public filename for the light mark.
      writeFile(join(outDir, 'mark-bone.svg'), squareSvg(MARK_VIEWBOX, star(BRAND.paper))),
      writeFile(join(outDir, 'avatar-ring.svg'), avatar),
    ]);
    const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
    for (const [name, svg] of [['mark', mark], ['avatar-ring', avatar]]) {
      await page.setContent(`<!doctype html><style>body{margin:0}svg{display:block;width:1024px;height:1024px}</style>${svg}`);
      const path = join(outDir, `${name}-1024.png`);
      await page.screenshot({ path, omitBackground: true });
      console.log('wrote', path);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
