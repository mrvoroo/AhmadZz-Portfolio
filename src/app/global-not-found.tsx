import type { Metadata } from 'next';
import './globals.css';
import { fonts } from '@/lib/fonts';
import { BASE } from '@/lib/content';

export const metadata: Metadata = { title: 'الصفحة مش موجودة' };

export default function NotFound() {
  return (
    <html lang="ar" dir="rtl" className={fonts}>
      <body>
        <div className="bg" />
        <main className="in lost">
          <h1>الصفحة دي ماتبنتش</h1>
          <p className="soft">الرابط غلط أو اتغير. <span lang="en">This page doesn’t exist.</span></p>
          <a className="btn" href={`${BASE}/`}>ارجع للرئيسية</a>
        </main>
      </body>
    </html>
  );
}
