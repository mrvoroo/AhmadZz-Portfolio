import '../../globals.css';
import { fonts } from '@/lib/fonts';
import { metadata as meta, viewport as view } from '@/lib/meta';

export const metadata = meta('en');
export const viewport = view;

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" dir="ltr" className={fonts}><body>{children}</body></html>;
}
