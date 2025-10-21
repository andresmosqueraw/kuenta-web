'use client';
import { useEffect } from 'react';
import { globalCache } from '@/utils/GlobalCache';

export function GlobalCacheInitializer() {
  useEffect(() => {
    console.log('🚀 GlobalCacheInitializer: Initializing global cache from localStorage...');
    globalCache.initializeFromLocalStorage();
  }, []);

  return null; // This component doesn't render anything
}
