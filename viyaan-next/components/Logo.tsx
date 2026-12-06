import { useId } from 'react';
import { LOGO_PATH, LOGO_VIEWBOX } from '@/lib/legacy/logo';

// The gold V mark, drawn as an inline SVG (no image file, so it is always sharp).
export default function Logo({ className }: { className?: string }) {
  const id = 'v-gold-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (
    <svg className={className} viewBox={LOGO_VIEWBOX} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6dfa6" />
          <stop offset=".5" stopColor="#b08a4a" />
          <stop offset="1" stopColor="#e2c58c" />
        </linearGradient>
      </defs>
      <path fill={`url(#${id})`} d={LOGO_PATH} />
    </svg>
  );
}
