/* STUB mark — the brand agent refines the geometry. API is fixed: <Mark size className /> and <Wordmark />. */
export function Mark({ size = 18, className, title }: { size?: number; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <path d="M12 1 13.9 10.1 23 12 13.9 13.9 12 23 10.1 13.9 1 12 10.1 10.1Z" fill="currentColor" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={['nx-wordmark', className].filter(Boolean).join(' ')}>
      <Mark />
      <span>naki</span>
    </span>
  );
}
