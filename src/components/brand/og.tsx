import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { ReactNode } from 'react';
import { BRAND, MARK_PATH, MARK_VIEWBOX } from './geometry';

export const OG_SIZE = { width: 1200, height: 630 };
const PAD = 72;
const ROW = 24;
const RAIL = 38;

export async function loadOgFonts() {
  const [display, mono, monoMedium] = await Promise.all([
    readFile(join(process.cwd(), 'src/app/fonts/ArchivoExpanded-Bold.ttf')),
    readFile(join(process.cwd(), 'src/app/fonts/IBMPlexMono-Regular.ttf')),
    readFile(join(process.cwd(), 'src/app/fonts/IBMPlexMono-Medium.ttf')),
  ]);

  return [
    { name: 'Archivo Expanded', data: display, weight: 700 as const },
    { name: 'IBM Plex Mono', data: mono, weight: 400 as const },
    { name: 'IBM Plex Mono', data: monoMedium, weight: 500 as const },
  ];
}

export const ogDisplayStyle = {
  fontFamily: 'Archivo Expanded',
  fontWeight: 700,
  letterSpacing: '-0.035em',
  lineHeight: 1,
} as const;

const labelStyle = {
  color: BRAND.inkTertiary,
  fontSize: 20,
  fontWeight: 500,
  letterSpacing: '0.06em',
} as const;

function PaperStock() {
  const { width, height } = OG_SIZE;
  const bandHeight = ROW * 3;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', top: 0, left: 0 }}>
      {Array.from({ length: Math.floor(height / (bandHeight * 2)) }, (_, index) => (
        <rect key={index} x={RAIL} y={(index * 2 + 1) * bandHeight} width={width - RAIL * 2} height={bandHeight} fill={BRAND.bar} />
      ))}
      {[RAIL, width - RAIL].map((x) => (
        <line key={x} x1={x} x2={x} y1={0} y2={height} stroke={BRAND.hole} />
      ))}
      {[RAIL / 2, width - RAIL / 2].flatMap((x) =>
        Array.from({ length: Math.floor(height / ROW) }, (_, index) => (
          <circle key={`${x}-${index}`} cx={x} cy={ROW / 2 + index * ROW} r={4.5} fill={BRAND.hole} />
        )),
      )}
    </svg>
  );
}

export function OgPerforation() {
  const width = OG_SIZE.width - PAD * 2;
  return (
    <svg width={width} height={2} viewBox={`0 0 ${width} 2`}>
      <line x1={0} y1={1} x2={width} y2={1} stroke={BRAND.ink} strokeOpacity={0.42} strokeDasharray="6 6" />
    </svg>
  );
}

export function OgSheet({
  label,
  location,
  address,
  children,
}: {
  label: string;
  location: string;
  address: string;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        ...OG_SIZE,
        background: BRAND.paper,
        color: BRAND.ink,
        fontFamily: 'IBM Plex Mono',
        padding: `52px ${PAD}px 44px`,
      }}
    >
      <PaperStock />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', ...labelStyle }}>{label}</div>
          <svg width={36} height={36} viewBox={MARK_VIEWBOX}>
            <path d={MARK_PATH} fill={BRAND.accent} />
          </svg>
        </div>
        <OgPerforation />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        {children}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <OgPerforation />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20 }}>
          <div style={{ display: 'flex', ...labelStyle, fontSize: 18 }}>{location.toUpperCase()}</div>
          <div style={{ display: 'flex', fontWeight: 500 }}>{address}</div>
        </div>
      </div>
    </div>
  );
}
