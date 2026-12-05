import type { CSSProperties } from 'react';
import { BRAND, MARK_PATH, MARK_PATH_SMALL, MARK_VIEWBOX } from './geometry';

type MarkProps = {
  /** Pixel number or any CSS length ('1em'). Default 18. */
  size?: number | string;
  className?: string;
  /** Accessible name. Omit for decorative use (the mark is then aria-hidden). */
  title?: string;
  style?: CSSProperties;
};

/**
 * The naki star ✦ fills with currentColor. Numeric sizes under 20px use the small optical cut.
 */
export function Mark({ size = 18, className, title, style }: MarkProps) {
  const small = typeof size === 'number' && size < 20;
  return (
    <svg
      viewBox={MARK_VIEWBOX}
      width={size}
      height={size}
      className={className}
      style={style}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <path d={small ? MARK_PATH_SMALL : MARK_PATH} fill="currentColor" />
    </svg>
  );
}

/**
 * The navigation wordmark uses IBM Plex Mono and a vermilion star that scales with the text.
 * Structure is load-bearing: resume.css hides `.nx-wordmark span` on very narrow screens.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={['nx-wordmark', className].filter(Boolean).join(' ')}>
      <MarkEm />
      <span>naki</span>
    </span>
  );
}

/**
 * "built by naki ✦" is the signature lockup for footers and colophons. Self-styled so it works
 * inside or outside the `.nx` scope; colours fall back to the brand hex values.
 */
export function Lockup({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <span
      className={['nx-lockup', className].filter(Boolean).join(' ')}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5em',
        fontFamily: 'var(--nx-mono, var(--font-plex-mono, ui-monospace, monospace))',
        fontWeight: 500,
        letterSpacing: '-0.01em',
        whiteSpace: 'nowrap',
        color: `var(--nx-fg, ${BRAND.ink})`,
        ...style,
      }}
    >
      <span style={{ color: `var(--nx-fg-3, ${BRAND.inkTertiary})`, fontWeight: 400 }}>built by</span>
      <span>naki</span>
      <MarkEm style={{ color: `var(--nx-accent, ${BRAND.accent})` }} />
    </span>
  );
}

/** The mark sized in em, for inline use beside text. Uses the display cut (it is rarely below 20px
 * in lockups only when the text itself is small, where the difference is sub-pixel). */
function MarkEm({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox={MARK_VIEWBOX} width="1.05em" height="1.05em" style={{ flex: 'none', ...style }} aria-hidden="true" focusable="false">
      <path d={MARK_PATH} fill="currentColor" />
    </svg>
  );
}
