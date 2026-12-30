import { defaults } from '@/content/defaults';
import type { Content, Lang } from './types';

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? '';
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const CACHE = 'site-content-v1';

/** Only https links and mail links ever reach an href. */
export const safeUrl = (u: string) => {
  try {
    const x = new URL(u);
    return x.protocol === 'https:' || x.protocol === 'mailto:' ? x.href : '';
  } catch {
    return '';
  }
};
export const safeImg = (u: string) => (/^\/[\w./-]+$/.test(u) ? BASE + u : safeUrl(u).startsWith('https:') ? safeUrl(u) : '');

/** Reads one language of a bilingual field and falls back to the other one. */
export const pick = <K extends string>(o: { [P in `${K}_ar` | `${K}_en`]: string }, k: K, l: Lang) => {
  const r = o as Record<string, string>;
  return r[`${k}_${l}`] || r[`${k}_${l === 'ar' ? 'en' : 'ar'}`] || '';
};

export const isContent = (x: unknown): x is Content => {
  const c = x as Content;
  return !!c && typeof c.email === 'string' && [c.links, c.projects, c.facts, c.about].every(Array.isArray);
};

export const liveProjects = (c: Content) => c.projects.filter((p) => p.show && p.status === 'live');

export const cached = (): Content => {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE) ?? 'null');
    return isContent(c) ? c : defaults;
  } catch {
    return defaults;
  }
};

export const refresh = async (): Promise<Content | null> => {
  if (!API_URL) return null;
  try {
    const r = await (await fetch(`${API_URL}?a=content`)).json();
    if (!r.ok || !isContent(r.content)) return null;
    try { localStorage.setItem(CACHE, JSON.stringify(r.content)); } catch {}
    return r.content;
  } catch {
    return null;
  }
};

export const call = async <T,>(body: Record<string, unknown>): Promise<T & { ok: boolean; error?: string }> => {
  // text/plain keeps the request simple, so Apps Script needs no CORS preflight.
  const r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
  return r.json();
};
