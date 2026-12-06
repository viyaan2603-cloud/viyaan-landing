import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

// Same brand fonts as the website, served from this app (no Google request).
const sans = localFont({ src: './fonts/geist-latin-wght-normal.woff2', weight: '100 900', variable: '--f-sans', display: 'swap', adjustFontFallback: 'Arial' });
const serif = localFont({ src: [{ path: './fonts/instrument-serif-latin-400-normal.woff2', weight: '400', style: 'normal' }, { path: './fonts/instrument-serif-latin-400-italic.woff2', weight: '400', style: 'italic' }], variable: '--f-serif', display: 'swap', adjustFontFallback: 'Times New Roman' });
const brand = localFont({ src: [{ path: './fonts/outfit-latin-600-normal.woff2', weight: '600' }, { path: './fonts/outfit-latin-700-normal.woff2', weight: '700' }], variable: '--f-brand', display: 'swap', adjustFontFallback: 'Arial' });

export const metadata: Metadata = {
  title: { default: 'Viyaan admin', template: '%s | Viyaan admin' },
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${brand.variable}`}>
      <body>{children}</body>
    </html>
  );
}
