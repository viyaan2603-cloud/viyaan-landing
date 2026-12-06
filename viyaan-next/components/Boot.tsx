'use client';
import { useEffect } from 'react';
import { setupForms } from '@/lib/legacy/forms';
import { showReviews } from '@/lib/legacy/reviews';
import { setupConsent } from '@/lib/legacy/consent';

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

// Wires up the page after it loads: menu, fade-ins, forms, cookie panel, the 3D V and the services carousel.
// Pages are normal links (a full page load each time), so one-time setup is marked on <html> and never doubled
// (React Strict Mode runs effects twice in development). Anything that creates 3D objects is torn down on cleanup.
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

    // sections fade in and gold lines draw as they come into view
    const watched = document.querySelectorAll('.reveal, .hero__lines, .rule, .steps');
    if (calm || !('IntersectionObserver' in window)) watched.forEach((el) => el.classList.add('on'));
    else {
      const io = new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
      }), { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
      watched.forEach((el) => io.observe(el));
      cleanups.push(() => io.disconnect());
    }

    // links such as "Need a website?" open the form with that need chosen
    once('need', () => {
      const select = document.querySelector<HTMLSelectElement>('select[name=need]');
      if (!select) return;
      const asked = new URLSearchParams(location.search).get('need');
      const opt = asked && [...select.options].find((o) => o.value === asked);
      if (opt) select.value = opt.value;
    });

    // the gold V in 3D (home page)
    const mark = document.getElementById('mark');
    if (mark && hasWebGL()) {
      const start = () => import('@/lib/legacy/hero').then((m) => m.startMark(mark, { calm, lite })).then((stop) => {
        if (cancelled) stop(); else { cleanups.push(stop); root.classList.add('gl'); }
      }).catch((err) => console.error('Viyaan 3D:', err));
      if ('requestIdleCallback' in window) { const id = requestIdleCallback(start, { timeout: 1200 }); cleanups.push(() => cancelIdleCallback(id)); }
      else { const id = globalThis.setTimeout(start, 300); cleanups.push(() => clearTimeout(id)); }
    }

    // the services carousel (services page)
    const svc = document.querySelector('[data-services]');
    if (svc && hasWebGL()) {
      import('@/lib/legacy/carousel').then((m) => {
        if (cancelled) return;
        try { cleanups.push(m.startCarousel(svc, { calm })); } catch (err) { console.error('Viyaan carousel:', err); }
      });
    }

    once('forms', setupForms);
    once('reviews', showReviews);
    once('consent', setupConsent);

    return () => { cancelled = true; cleanups.splice(0).forEach((fn) => fn()); root.classList.remove('gl'); };
  }, []);
  return null;
}
