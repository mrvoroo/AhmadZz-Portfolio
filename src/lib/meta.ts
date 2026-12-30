import type { Metadata, Viewport } from 'next';
import { copy } from '@/content/copy';
import type { Lang } from './types';

const site = process.env.NEXT_PUBLIC_SITE_URL ?? '';

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0a0a0d', colorScheme: 'dark' };

export const metadata = (l: Lang): Metadata => {
  const t = copy[l];
  const base: Metadata = { title: t.title, description: t.description };
  if (!site) return base;
  return {
    ...base,
    metadataBase: new URL(site),
    alternates: { canonical: l === 'ar' ? '/' : '/en/', languages: { ar: '/', en: '/en/', 'x-default': '/' } },
    openGraph: { title: t.title, description: t.description, type: 'profile', url: l === 'ar' ? '/' : '/en/', locale: l === 'ar' ? 'ar_SA' : 'en_US', images: [{ url: '/preview.jpg', width: 1200, height: 630, alt: t.title }] },
    twitter: { card: 'summary_large_image' },
  };
};
