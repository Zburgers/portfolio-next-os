import { ImageResponse } from 'next/og';
import { BRAND } from '@/components/brand/geometry';
import { OG_SIZE, OgSheet, loadOgFonts, ogDisplayStyle } from '@/components/brand/og';
import { profile } from '@/lib/profile';
import { siteHost } from '@/lib/site';

export const alt = `${profile.name}, résumé. ${profile.title}, ${profile.location}. ${siteHost}/resume`;
export const size = OG_SIZE;
export const contentType = 'image/png';

const wins = profile.wins.slice(0, 3).map((win) => ({
  ...win,
  qualifier: win.label === 'median persistent-call latency' ? 'ISOLATED BENCHMARK' : '',
}));

export default async function ResumeOpenGraphImage() {
  const fonts = await loadOgFonts();
  return new ImageResponse(
    (
      <OgSheet label="RÉSUMÉ" location={profile.location} address={`${siteHost}/resume`}>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 58, gap: 18 }}>
          <div style={{ display: 'flex', ...ogDisplayStyle, fontSize: 88, whiteSpace: 'nowrap' }}>
            {profile.name}
          </div>
          <div style={{ display: 'flex', color: BRAND.inkSecondary, fontSize: 21, fontWeight: 500, letterSpacing: '0.06em' }}>
            {profile.title.toUpperCase()}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            marginTop: 34,
            background: BRAND.barStrong,
            borderTop: `1px solid ${BRAND.hole}`,
            borderBottom: `1px solid ${BRAND.hole}`,
          }}
        >
          {wins.map(({ value, label, context, qualifier }, index) => (
            <div
              key={label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                gap: 7,
                padding: '15px 17px',
                borderLeft: index > 0 ? `1px solid ${BRAND.hole}` : '0px solid transparent',
              }}
            >
              <div style={{ display: 'flex', fontSize: 32, fontWeight: 500 }}>{value}</div>
              <div style={{ display: 'flex', fontSize: 16 }}>{label}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: 14, letterSpacing: '0.03em', color: BRAND.inkSecondary }}>
                <div style={{ display: 'flex' }}>{context.toUpperCase()}</div>
                {qualifier && <div style={{ display: 'flex' }}>{qualifier}</div>}
              </div>
            </div>
          ))}
        </div>
      </OgSheet>
    ),
    { ...size, fonts },
  );
}
