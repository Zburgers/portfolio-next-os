/* Where the moon actually is, cheaply. Truncated lunar theory (the six largest
   longitude terms, good to a few tenths of a degree) plus a Lahiri ayanamsa, which is
   far finer than a nakshatra (13°20′). Client-only: it depends on the current time. */

export const NAKSHATRAS = [
  'Ashwini',
  'Bharani',
  'Krittika',
  'Rohini',
  'Mrigashira',
  'Ardra',
  'Punarvasu',
  'Pushya',
  'Ashlesha',
  'Magha',
  'Purva Phalguni',
  'Uttara Phalguni',
  'Hasta',
  'Chitra',
  'Swati',
  'Vishakha',
  'Anuradha',
  'Jyeshtha',
  'Mula',
  'Purva Ashadha',
  'Uttara Ashadha',
  'Shravana',
  'Dhanishta',
  'Shatabhisha',
  'Purva Bhadrapada',
  'Uttara Bhadrapada',
  'Revati',
] as const;

const DEG = Math.PI / 180;
const norm = (deg: number) => ((deg % 360) + 360) % 360;
const sin = (deg: number) => Math.sin(deg * DEG);

export type LunarState = {
  /** Sun–moon elongation in radians: 0 new, π/2 first quarter, π full, 3π/2 last quarter. */
  elongation: number;
  /** 0-based index into NAKSHATRAS. */
  index: number;
  name: (typeof NAKSHATRAS)[number];
};

export function lunarNow(date: Date = new Date()): LunarState {
  const d = date.getTime() / 86_400_000 - 10_957.5; // days since J2000.0
  // Sun
  const g = norm(357.529 + 0.98560028 * d);
  const sunLon = norm(280.459 + 0.98564736 * d + 1.915 * sin(g) + 0.02 * sin(2 * g));
  // Moon
  const L = norm(218.3164477 + 13.17639648 * d);
  const M = norm(134.9633964 + 13.06499295 * d);
  const D = norm(297.8501921 + 12.19074912 * d);
  const F = norm(93.272095 + 13.22935024 * d);
  const moonLon = norm(
    L + 6.289 * sin(M) + 1.274 * sin(2 * D - M) + 0.658 * sin(2 * D) + 0.214 * sin(2 * M) - 0.186 * sin(g) - 0.114 * sin(2 * F),
  );
  const ayanamsa = 23.853 + 0.013969 * (d / 365.25);
  const index = Math.floor(norm(moonLon - ayanamsa) / (360 / 27)) % 27;
  return { elongation: norm(moonLon - sunLon) * DEG, index, name: NAKSHATRAS[index] };
}

export const PHASES = [
  'New moon',
  'Waxing crescent',
  'First quarter',
  'Waxing gibbous',
  'Full moon',
  'Waning gibbous',
  'Last quarter',
  'Waning crescent',
] as const;
export type PhaseName = (typeof PHASES)[number];

/** Phase from a light vector in screen space (x right, z toward the viewer). */
export function phaseFromLight(lx: number, lz: number): PhaseName {
  const el = Math.acos(Math.max(-1, Math.min(1, lz))) / DEG; // 0 = lit face toward us
  const waxing = lx >= 0;
  if (el < 22.5) return 'Full moon';
  if (el < 67.5) return waxing ? 'Waxing gibbous' : 'Waning gibbous';
  if (el < 112.5) return waxing ? 'First quarter' : 'Last quarter';
  if (el < 157.5) return waxing ? 'Waxing crescent' : 'Waning crescent';
  return 'New moon';
}
