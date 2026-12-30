'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { defaults } from '@/content/defaults';
import { cached, refresh } from '@/lib/content';
import type { Content } from '@/lib/types';

const CALM = '(prefers-reduced-motion: reduce)';
const watch = (cb: () => void) => {
  const m = matchMedia(CALM);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
};
export const useCalm = () => useSyncExternalStore(watch, () => matchMedia(CALM).matches, () => false);

/** Defaults first, then the visitor's cached copy, then the live sheet. */
export const useContent = () => {
  const [content, set] = useState<Content>(defaults);
  useEffect(() => {
    let on = true;
    set(cached());
    refresh().then((c) => { if (on && c) set(c); });
    return () => { on = false; };
  }, []);
  return content;
};
