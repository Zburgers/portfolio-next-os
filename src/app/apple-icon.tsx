import { ImageResponse } from 'next/og';
import { BRAND, MARK_PATH, MARK_VIEWBOX } from '@/components/brand/geometry';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          background: BRAND.paper,
        }}
      >
        <div style={{ display: 'flex', position: 'absolute', top: 62, width: '100%', height: 56, background: BRAND.bar }} />
        <svg width={130} height={130} viewBox={MARK_VIEWBOX}>
          <path d={MARK_PATH} fill={BRAND.accent} />
        </svg>
      </div>
    ),
    size,
  );
}
