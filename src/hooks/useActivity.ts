'use client';

import { useEffect, useState } from 'react';
import type { ActivityResponse } from '@/lib/activity-types';

let cached: Promise<ActivityResponse | null> | null = null;

function loadActivity(): Promise<ActivityResponse | null> {
  cached ??= fetch('/api/github/activity')
    .then((response) => (response.ok ? (response.json() as Promise<ActivityResponse>) : null))
    .catch(() => null);
  return cached;
}

/** Live public GitHub activity, fetched once per page load and shared by every consumer. */
export function useActivity(): { data: ActivityResponse | null; loading: boolean } {
  const [data, setData] = useState<ActivityResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    loadActivity().then((result) => {
      if (!alive) return;
      setData(result);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  return { data, loading };
}
