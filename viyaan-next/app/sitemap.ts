import type { MetadataRoute } from 'next';

const site = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
const paths = ['/', '/services', '/how-we-work', '/faq', '/contact', '/reviews', '/blog', '/blog/booking-system-turf-clinic', '/blog/small-business-website-checklist', '/privacy', '/terms', '/cookies'];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((p) => ({ url: site + (p === '/' ? '/' : p), changeFrequency: p.startsWith('/blog') || p === '/' ? 'monthly' : 'yearly', priority: p === '/' ? 1 : p === '/services' || p === '/contact' ? 0.8 : 0.5 }));
}
