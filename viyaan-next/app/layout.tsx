import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Boot from '@/components/Boot';
import StickyCta from '@/components/StickyCta';

// Fonts are served from this site (no Google request). Next.js preloads them and sizes a fallback font to match,
// so the page does not jump when they arrive.
const sans = localFont({ src: './fonts/geist-latin-wght-normal.woff2', weight: '100 900', variable: '--f-sans', display: 'swap', adjustFontFallback: 'Arial' });
const serif = localFont({ src: [{ path: './fonts/instrument-serif-latin-400-normal.woff2', weight: '400', style: 'normal' }, { path: './fonts/instrument-serif-latin-400-italic.woff2', weight: '400', style: 'italic' }], variable: '--f-serif', display: 'swap', adjustFontFallback: 'Times New Roman' });
const brand = localFont({ src: [{ path: './fonts/outfit-latin-600-normal.woff2', weight: '600' }, { path: './fonts/outfit-latin-700-normal.woff2', weight: '700' }], variable: '--f-brand', display: 'swap', adjustFontFallback: 'Arial' });

const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const TITLE = 'Viyaan — Websites, Booking Systems, Software & AI Automation';
const DESC = 'Viyaan is a software and AI studio in Chidambaram, Tamil Nadu. Websites that bring customers, booking and appointment systems for turfs and clinics, business software, AI automation and retention systems.';

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: TITLE,
  description: DESC,
  icons: { icon: '/favicon.svg' },
  openGraph: { title: 'Viyaan — Software & AI Studio', description: 'Websites, booking systems, custom software, AI automation and customer retention systems, built around your business.', type: 'website', siteName: 'Viyaan', images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Viyaan Software & AI Studio' }] },
  twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: '#faf7f0', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

// Runs before the page paints: marks weak or small devices ("lite") and reduced-motion users ("calm").
const BOOT = `(function(){var d=document.documentElement,n=navigator;var small=matchMedia('(max-width: 800px)').matches||matchMedia('(pointer: coarse)').matches;var weak=(n.hardwareConcurrency&&n.hardwareConcurrency<=4)||(n.deviceMemory&&n.deviceMemory<=4);if(small||weak)d.classList.add('lite');if(matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('calm');d.classList.add('js');})();`;

// What search engines read about the business. No ratings or reviews are claimed.
const LD = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'Viyaan Software & AI Studio',
  url: site,
  logo: site + '/favicon.svg',
  image: site + '/og.png',
  description: DESC,
  email: 'viyaan2603@gmail.com',
  telephone: '+917339129828',
  address: { '@type': 'PostalAddress', addressLocality: 'Chidambaram', addressRegion: 'Tamil Nadu', addressCountry: 'IN' },
  areaServed: 'IN',
  knowsAbout: ['Websites', 'Booking and appointment systems', 'Business software', 'AI and workflow automation', 'Customer retention systems'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${brand.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD).replace(/</g, '\u003c') }} />
      </head>
      <body>
        <div className="sprog" aria-hidden="true"></div>
        <Header />
        {children}
        <Footer />
        <StickyCta />
        <Boot />
        {process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN && (
          // Cloudflare Web Analytics: cookieless. Switched on only when the token is set (after hosting).
          <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({ token: process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN })} />
        )}
      </body>
    </html>
  );
}
