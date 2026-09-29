import { ImageResponse } from 'next/og';

export const alt = 'Nakshatra Kundlas — Systems, full stack, applied AI';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{
      display: 'flex',
      width: '100%',
      height: '100%',
      padding: 34,
      background: '#0b1118',
      color: '#e9f0f3',
      fontFamily: 'sans-serif',
    }}>
      <div style={{ display: 'flex', flex: 1, flexDirection: 'column', border: '1px solid #293540', borderRadius: 20, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 56, padding: '0 24px', borderBottom: '1px solid #293540', color: '#aab8c2', fontSize: 18, fontFamily: 'monospace' }}>
          <span style={{ width: 12, height: 12, borderRadius: 99, background: '#ff6259' }} />
          <span style={{ width: 12, height: 12, borderRadius: 99, background: '#ffbd44' }} />
          <span style={{ width: 12, height: 12, borderRadius: 99, background: '#00c84a' }} />
          <span style={{ marginLeft: 10 }}>nakshatra@next-os: ~/profile</span>
        </div>
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'space-between', padding: '38px 54px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 740 }}>
            <div style={{ color: '#83d5c5', fontSize: 18, fontFamily: 'monospace', letterSpacing: 3 }}>NAKSHATRA KUNDLAS</div>
            <div style={{ display: 'flex', flexDirection: 'column', marginTop: 20, fontSize: 62, fontWeight: 700, letterSpacing: '-3px', lineHeight: 1.02 }}>
              <span>Build the parts</span><span>that keep working.</span>
            </div>
            <div style={{ marginTop: 24, color: '#afbdc6', fontSize: 23 }}>Systems / Full stack / Applied AI</div>
          </div>
          <div style={{ display: 'flex', width: 128, height: 128, alignItems: 'center', justifyContent: 'center', border: '1px solid #3d6e67', borderRadius: 28, background: '#10201f', color: '#83d5c5', fontFamily: 'monospace', fontSize: 66 }}>$_</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', height: 50, padding: '0 24px', borderTop: '1px solid #293540', color: '#91a0a8', fontSize: 16, fontFamily: 'monospace' }}>
          <span style={{ color: '#83d5c5' }}>$</span><span style={{ marginLeft: 10 }}>open selected-work</span>
        </div>
      </div>
    </div>,
    size,
  );
}
