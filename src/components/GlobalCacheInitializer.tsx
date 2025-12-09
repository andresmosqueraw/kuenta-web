'use client';
import { useEffect } from 'react';
import { globalCache } from '@/utils/GlobalCache';

export function GlobalCacheInitializer() {
  useEffect(() => {
    globalCache.initializeFromLocalStorage();
  }, []);

  return null; // This component doesn't render anything
}
