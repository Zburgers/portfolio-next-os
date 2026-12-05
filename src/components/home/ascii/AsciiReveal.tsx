'use client';

/* STUB — the hero/ASCII agent replaces the body. The props contract is fixed. */
export type AsciiRevealProps = {
  src: string;
  alt: string;
  className?: string;
  /** 'inview' (default): image develops out of ASCII dither when scrolled into view.
   *  'hover': stays ASCII until hovered/focused. 'manual': controlled by `revealed`. */
  trigger?: 'inview' | 'hover' | 'manual';
  revealed?: boolean;
  /** Intrinsic aspect ratio as width/height, used to reserve space (default 16/10). */
  aspect?: number;
};

export function AsciiReveal({ src, alt, className, aspect = 16 / 10 }: AsciiRevealProps) {
  return (
    <div className={className} style={{ aspectRatio: String(aspect), position: 'relative', overflow: 'hidden' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
  );
}
