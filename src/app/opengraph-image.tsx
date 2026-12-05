import { ImageResponse } from 'next/og';
import { BRAND } from '@/components/brand/geometry';
import { OG_SIZE, OgSheet, loadOgFonts, ogDisplayStyle } from '@/components/brand/og';
import { profile } from '@/lib/profile';
import { siteHost } from '@/lib/site';

export const alt = `I build the parts that keep working. ${profile.name}, ${profile.title}. ${siteHost}`;
export const size = OG_SIZE;
export const contentType = 'image/png';

export default async function OpenGraphImage() {
  const fonts = await loadOgFonts();
  return new ImageResponse(
    (
      <OgSheet label="PORTFOLIO" location={profile.location} address={siteHost}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1, gap: 23 }}>
          <div style={{ display: 'flex', color: BRAND.inkSecondary, fontSize: 21, fontWeight: 500, letterSpacing: '0.06em' }}>
            {profile.title.toUpperCase()}
          </div>
          <div style={{ display: 'flex', ...ogDisplayStyle, fontSize: 98 }}>
            {profile.name}
          </div>
          <div style={{ display: 'flex', gap: 13, ...ogDisplayStyle, fontSize: 47 }}>
            <span>I build the parts that</span>
            <span style={{ color: BRAND.accent }}>keep working.</span>
          </div>
        </div>
      </OgSheet>
    ),
    { ...size, fonts },
  );
}
