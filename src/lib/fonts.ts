import { Alexandria, IBM_Plex_Sans_Arabic } from 'next/font/google';

export const head = Alexandria({ subsets: ['arabic', 'latin'], weight: ['700', '800'], variable: '--head', display: 'swap' });
export const text = IBM_Plex_Sans_Arabic({ subsets: ['arabic', 'latin'], weight: ['400', '600'], variable: '--body', display: 'swap' });
export const fonts = `${head.variable} ${text.variable}`;
