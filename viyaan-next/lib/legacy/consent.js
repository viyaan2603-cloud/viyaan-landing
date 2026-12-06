// Optional analytics and marketing, only with the visitor's permission.
// With no IDs in config.js nothing here loads anything, and the banner never shows by itself.
import { tracking } from './config.js';

const KEY = 'viyaan-consent';
const has = { analytics: !!tracking.googleAnalyticsId, marketing: !!tracking.metaPixelId };
const anyTracking = has.analytics || has.marketing;

function read() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } }
function write(choice) { try { localStorage.setItem(KEY, JSON.stringify({ ...choice, date: new Date().toISOString().slice(0, 10) })); } catch { /* storage blocked */ } }

function addScript(src) { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); }

let loaded = { analytics: false, marketing: false };
function load(choice) {
  if (choice.analytics && has.analytics && !loaded.analytics) {
    loaded.analytics = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', tracking.googleAnalyticsId, { anonymize_ip: true });
    addScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(tracking.googleAnalyticsId));
  }
  if (choice.marketing && has.marketing && !loaded.marketing) {
    loaded.marketing = true;
    const q = []; const fbq = function fbq() { q.push(arguments); };
    fbq.queue = q; fbq.loaded = true; fbq.version = '2.0'; fbq.push = fbq;
    window.fbq = window._fbq = fbq;
    fbq('init', tracking.metaPixelId); fbq('track', 'PageView');
    addScript('https://connect.facebook.net/en_US/fbevents.js');
  }
}

export function setupConsent() {
  const box = document.getElementById('consent');
  if (!box) return;
  const opts = box.querySelector('[data-consent-opts]');
  const text = box.querySelector('[data-consent-text]');
  const btns = box.querySelectorAll('[data-consent]');
  // only offer the switches that something actually uses
  box.querySelectorAll('[data-kind]').forEach((l) => { l.hidden = !has[l.dataset.kind]; });

  const saved = read();
  if (saved) load(saved);

  const open = (focus = true) => {
    const now = read() || { analytics: false, marketing: false };
    box.querySelectorAll('input[name]').forEach((i) => { i.checked = !!now[i.name]; });
    if (!anyTracking) {
      text.innerHTML = 'This website uses no analytics, advertising or tracking cookies, so there is nothing to switch on or off. <a href="/cookies.html">Cookie policy</a>';
      opts.hidden = true;
      btns.forEach((b) => { b.hidden = b.dataset.consent !== 'reject'; });
      box.querySelector('[data-consent=reject]').textContent = 'Close';
    }
    box.hidden = false;
    if (focus) box.querySelector('button:not([hidden])')?.focus();
  };
  const close = () => { box.hidden = true; };

  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-consent]');
    if (!b) return;
    if (anyTracking) {
      const pick = (v) => ({ analytics: v, marketing: v });
      const choice = b.dataset.consent === 'accept' ? pick(true)
        : b.dataset.consent === 'reject' ? pick(false)
        : { analytics: box.querySelector('input[name=analytics]').checked, marketing: box.querySelector('input[name=marketing]').checked };
      write(choice);
      // switched off after being on: a reload makes sure nothing keeps running
      if ((loaded.analytics && !choice.analytics) || (loaded.marketing && !choice.marketing)) location.reload();
      else load(choice);
    }
    close();
  });
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (read() || !anyTracking)) close(); });
  document.querySelectorAll('[data-cookie-settings]').forEach((b) => b.addEventListener('click', open));

  if (anyTracking && !saved) open(false); // shown, but it does not take the keyboard focus from the page
}
