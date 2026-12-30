import type { Metadata } from 'next';
import '../../globals.css';
import { fonts } from '@/lib/fonts';
import { viewport as view } from '@/lib/meta';

export const metadata: Metadata = { title: 'لوحة التحكم', robots: { index: false, follow: false } };
export const viewport = view;

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ar" dir="rtl" className={fonts}><body>{children}</body></html>;
}
