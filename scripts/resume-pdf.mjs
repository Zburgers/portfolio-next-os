#!/usr/bin/env node
/**
 * Render /resume to a real-text A4 PDF (print stylesheet, no screenshots).
 *
 * Usage (npm script suggestion: "resume:pdf": "node scripts/resume-pdf.mjs"):
 *   node scripts/resume-pdf.mjs [--url http://localhost:3417/resume] [--out /tmp/pnos-resume.pdf]
 *   RESUME_PHONE="+91 00000 00000" node scripts/resume-pdf.mjs --out public/resume.pdf
 *
 * RESUME_PHONE (optional) is injected into the [data-phone] slot at render time, so the phone
 * number never appears in the site's HTML. Requires the dev/prod server to be running.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { chromium } from 'playwright';

const TITLE = 'Nakshatra Kundlas · Résumé';

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const url = arg('url', 'http://localhost:3417/resume');
const out = resolve(arg('out', '/tmp/pnos-resume.pdf'));
const phone = process.env.RESUME_PHONE?.trim();

function pageCount(file) {
  try {
    const info = execFileSync('pdfinfo', [file], { encoding: 'utf8' });
    const m = info.match(/^Pages:\s+(\d+)/m);
    if (m) return Number(m[1]);
  } catch {}
  const buf = readFileSync(file, 'latin1');
  return (buf.match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length;
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const res = await page.goto(url, { waitUntil: 'networkidle' });
  if (!res || !res.ok()) throw new Error(`Failed to load ${url} (${res?.status()})`);

  await page.emulateMedia({ media: 'print' });

  await page.evaluate(
    async ({ phone, title }) => {
      document.title = title; // Chromium uses document.title as the PDF Title metadata
      if (phone) {
        const slot = document.querySelector('[data-phone]');
        if (!slot) throw new Error('[data-phone] slot not found');
        slot.textContent = phone;
        slot.hidden = false;
      }
      await document.fonts.ready;
    },
    { phone, title: TITLE },
  );

  mkdirSync(dirname(out), { recursive: true });
  await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
  if (errors.length) console.warn('Page errors:', errors.join('; '));
} finally {
  await browser.close();
}

const pages = pageCount(out);
console.log(`Wrote ${out} (${pages} page${pages === 1 ? '' : 's'})${phone ? ' with phone' : ' without phone'}`);
if (pages > 2) {
  console.error('Warning: résumé exceeds 2 pages.');
  process.exitCode = 1;
}
