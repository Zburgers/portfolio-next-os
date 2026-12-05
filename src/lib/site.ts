/**
 * The address this build is served from. Set NEXT_PUBLIC_SITE_URL once the apex
 * (builtbynaki.tech) points at Vercel; until then cards and footers show the
 * address a visitor can actually reach.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://portfolio-next-os.vercel.app').replace(/\/+$/, '');
export const siteHost = new URL(siteUrl).host;
