'use client';
import { useEffect } from 'react';
import { setupForms } from '@/lib/legacy/forms';
import { setupConsent } from '@/lib/legacy/consent';

// Wires up the page after it loads: menu, fade-ins, scroll scenes, forms and the cookie panel.
// Pages are normal links (a full page load each time), so one-time setup is marked on <html> and never doubled
// (React Strict Mode runs effects twice in development). 
export default function Boot() {
  useEffect(() => {
    const root = document.documentElement;
    const calm = root.classList.contains('calm');
    const lite = root.classList.contains('lite');
    const once = (key: string, fn: () => void) => { if (root.dataset[key]) return; root.dataset[key] = '1'; fn(); };
    const cleanups: Array<() => void> = [];
    let cancelled = false;

    document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

    once('nav', () => {
      const mnav = document.querySelector<HTMLDetailsElement>('.mnav');
      mnav?.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) mnav.open = false; });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mnav?.open) { mnav.open = false; mnav.querySelector('summary')?.focus(); }
      });
    });

    // fade-ins, scroll scenes, parallax and the progress line (see lib/legacy/scroll.js)
    import('@/lib/legacy/scroll').then((m) => { if (!cancelled) cleanups.push(m.startScroll({ calm, lite })); });

    // Counts of key actions (no cookies, no personal data): see /api/track
    once('track', () => {
      const send = (e: string) => { try { navigator.sendBeacon('/api/track', JSON.stringify({ e, p: location.pathname })); } catch { /* counting is optional */ } };
      // A page view also says which website sent the visitor (host only, never the full address), any campaign
      // tag in the link, and whether the screen is a phone, tablet or computer. No cookie, no IP, no identifier.
      try {
        let r = '';
        if (document.referrer) { const h = new URL(document.referrer).host; if (h && h !== location.host) r = h.replace(/^www\./, '').slice(0, 60); }
        const q = new URLSearchParams(location.search);
        const u = [q.get('utm_source'), q.get('utm_medium')].filter(Boolean).join(' / ').replace(/[^\w .+\/-]/g, '').slice(0, 60);
        const w = window.innerWidth;
        navigator.sendBeacon('/api/track', JSON.stringify({ e: 'view', p: location.pathname, r, u, d: w < 600 ? 'phone' : w < 1024 ? 'tablet' : 'computer' }));
      } catch { /* counting is optional */ }
      document.addEventListener('click', (ev) => {
        const a = (ev.target as HTMLElement).closest?.('a, img[data-zoom]') as HTMLElement | null;
        if (!a) return;
        const href = a.getAttribute('href') || '';
        if (a.tagName === 'IMG') send('sample_open');
        else if (href.startsWith('tel:')) send('call_click');
        else if (href.includes('wa.me')) send('whatsapp_click');
        else if (a.classList.contains('btn--demo') || a.dataset.track === 'demo_click') send('demo_click');
      });
    });

    // links such as "Need a website?" open the form with that need chosen
    once('need', () => {
      const select = document.querySelector<HTMLSelectElement>('select[name=need]');
      if (!select) return;
      const asked = new URLSearchParams(location.search).get('need');
      const opt = asked && [...select.options].find((o) => o.value === asked);
      if (opt) select.value = opt.value;
    });

    once('forms', setupForms);
    once('consent', setupConsent);

    return () => { cancelled = true; cleanups.splice(0).forEach((fn) => fn()); };
  }, []);
  return null;
}
