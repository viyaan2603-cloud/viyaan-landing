import { useId } from 'react';
import { LOGO_PATH, LOGO_VIEWBOX } from '@/lib/logo';

// The approved Viyaan gold V mark (same as the website), inline SVG so it is always sharp.
export function Mark({ className }: { className?: string }) {
  const id = 'v-gold-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (
    <svg className={className} viewBox={LOGO_VIEWBOX} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6dfa6" /><stop offset=".5" stopColor="#b08a4a" /><stop offset="1" stopColor="#e2c58c" />
        </linearGradient>
      </defs>
      <path fill={`url(#${id})`} d={LOGO_PATH} />
    </svg>
  );
}

// Mark + company name, the same lockup as the website header.
export default function Lockup({ big }: { big?: boolean }) {
  return (
    <span className={'lockup' + (big ? ' big' : '')}>
      <Mark className="lockup__mark" />
      <span><b>Viyaan</b><small>Software &amp; AI Studio</small></span>
    </span>
  );
}
