'use client';

import { useEffect } from 'react';

/** The desktop OS needs a real screen; phones go to the homepage instead. */
export default function MobilePortfolio() {
  useEffect(() => {
    window.location.replace('/');
  }, []);
  return (
    <p
      className="nx"
      style={{ padding: 24, margin: 0, fontFamily: 'var(--nx-sans)', color: 'var(--nx-fg)', background: 'var(--nx-bg)', minHeight: '100dvh' }}
    >
      The desktop needs a bigger screen. <a href="/" style={{ textDecoration: 'underline' }}>Go to the homepage</a>.
    </p>
  );
}
