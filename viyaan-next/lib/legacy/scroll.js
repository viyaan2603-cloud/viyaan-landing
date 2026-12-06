// One scroll system for every page. It only toggles classes and writes CSS variables; all movement is transform and
// opacity in the stylesheet. Nothing here runs for visitors who ask for reduced motion (the "calm" class).
//   .reveal / auto targets  fade and rise once when they come into view
//   [data-scene]            writes --p (0 to 1) as the visitor scrolls through a section, which the CSS uses
//   [data-par="n"]          drifts slightly against the scroll (n is pixels over one screen of scrolling)
//   .sprog                  thin progress line at the top of the page
import Lenis from 'lenis';
const AUTO = '.prose > *, .faq__list details, .review, .post-card, .contact-side > *, .contact-form, .reviews-layout > *, .callout, .foot__grid > div, .empty, .blog-cta';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function startScroll({ calm, lite }) {
  const root = document.documentElement;
  const cleanups = [];
  const targets = [...document.querySelectorAll('.reveal, [data-rv], .hero__lines, .rule, ' + AUTO)];

  // fade-ins, with a small stagger between neighbours
  if (calm || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('on'));
  } else {
    const seen = new Map();
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px 12% 0px", threshold: 0.05 });
    targets.forEach((el) => {
      const n = seen.get(el.parentElement) || 0;
      seen.set(el.parentElement, n + 1);
      if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', Math.min(n, 6) * 70 + 'ms');
      io.observe(el);
    });
    cleanups.push(() => io.disconnect());
  }
  if (calm) return () => cleanups.splice(0).forEach((f) => f());

  // Inertia scrolling on desktop: the page glides to a stop instead of halting, which makes every scene feel heavier and richer.
  if (!lite) {
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: { offset: -80 } });
    let raf = 0;
    const tick = (t) => { lenis.raf(t); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    cleanups.push(() => { cancelAnimationFrame(raf); lenis.destroy(); });
  }

  const bar = document.querySelector('.sprog');
  const scenes = [...document.querySelectorAll('[data-scene]')];
  const pars = [...document.querySelectorAll('[data-par]')];
  let vh = innerHeight, ticking = false;

  function frame() {
    ticking = false;
    // Safety net: a fast scroll can jump past an element before the observer sees it. Anything at or above the
    // bottom of the screen must be showing, never left hidden (that would look like a big empty gap).
    for (const el of targets) { if (!el.classList.contains('on') && el.getBoundingClientRect().top < innerHeight) el.classList.add('on'); }
    const y = scrollY, max = root.scrollHeight - vh;
    if (bar && max > 0) bar.style.transform = `scaleX(${clamp(y / max, 0, 1).toFixed(4)})`;
    for (const s of scenes) {
      const r = s.getBoundingClientRect();
      if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) continue;
      const pinned = getComputedStyle(s.firstElementChild).position === 'sticky';
      const p = pinned ? clamp(-r.top / Math.max(1, r.height - vh), 0, 1) : clamp((vh - r.top) / (vh + r.height), 0, 1);
      s.style.setProperty('--p', p.toFixed(4));
    }
    for (const el of pars) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue;
      const c = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.setProperty('--py', (c * -Number(el.dataset.par || 0)).toFixed(1) + 'px');
    }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  const onResize = () => { vh = innerHeight; onScroll(); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onResize);
  cleanups.push(() => { removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); });
  frame();
  return () => cleanups.splice(0).forEach((f) => f());
}
