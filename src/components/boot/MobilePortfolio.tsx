'use client';

import { useEffect } from 'react';

/** The desktop OS needs a real screen; phones go to the homepage instead. */
export default function MobilePortfolio() {
  useEffect(() => {
    window.location.replace('/');
  }, []);
  return (
    <p style={{ padding: 24, fontFamily: 'system-ui', color: '#ede7da', background: '#0a0a09', minHeight: '100dvh' }}>
      The desktop needs a bigger screen. <a href="/" style={{ textDecoration: 'underline' }}>Go to the homepage</a>.
    </p>
  );
}
