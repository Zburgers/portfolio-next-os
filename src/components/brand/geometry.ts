/**
 * The naki star on a 24-unit grid, centred at (12, 12). Its four concave sides
 * are sheared by 13°. The shape has 180° rotational symmetry.
 */
export const MARK_VIEWBOX = '0 0 24 24';

/** Display cut: use from 20px up. */
export const MARK_PATH =
  'M14.65 0.5C13.88 7.4 15.71 11.18 20.8 12C15.33 12.82 11.76 16.6 9.35 23.5C10.12 16.6 8.29 12.82 3.2 12C8.67 11.18 12.24 7.4 14.65 0.5Z';

/** Small cut: fuller waist and blunter tips for favicons and small marks. */
export const MARK_PATH_SMALL =
  'M14.65 0.5C14.17 6.94 16.1 11 20.8 12C15.64 13 11.83 17.06 9.35 23.5C9.83 17.06 7.9 13 3.2 12C8.36 11 12.17 6.94 14.65 0.5Z';

/** Rounded 8-bit sRGB equivalents of the OKLCH tokens in src/styles/brand.css. */
export const BRAND = {
  paper: '#f4f8f5',
  paperRaised: '#fbfdfb',
  bar: '#dcf2e4',
  barStrong: '#c8e9d4',
  hole: '#d5ddd7',
  ink: '#121824',
  inkSecondary: '#39404c',
  inkTertiary: '#5b616a',
  accent: '#c21a13',
  accentDeep: '#a2080c',
  nightPaper: '#09100d',
  nightBar: '#0d1a13',
  nightInk: '#e3eae4',
  nightAccent: '#f76046',
} as const;
