'use client';
import { usePathname } from 'next/navigation';

// On phones the two actions stay fixed at the bottom of the screen, within thumb reach. Hidden on the contact page,
// which is already the form.
export default function StickyCta() {
  const path = usePathname();
  if (path === '/contact') return null;
  return (
    <div className="stickycta">
      <a className="btn btn--call" href="tel:+917339129828">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>
        <span>Call now</span>
      </a>
      <a className="btn btn--demo" href="/contact"><span>Get your free demo</span><i aria-hidden="true">→</i></a>
    </div>
  );
}
