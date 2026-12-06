// The big "Viyaan" wordmark, drawn so the letters carry the business: the "i" is a text cursor topped by an AI sparkle,
// and the second "a" is a chat bubble. "Software & AI Studio" sits in the gap above "yaan".
// Letter positions come from the real Outfit Bold advance widths, so the shapes line up with the font.
export default function Wordmark({ className = '' }: { className?: string }) {
  const font = { fontFamily: 'var(--f-brand), Outfit, sans-serif', fontWeight: 700 } as const;
  return (
    <svg className={`wm ${className}`} viewBox="-2 -82 332 120" role="img" aria-label="Viyaan, Software and AI Studio" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="wm-g" gradientUnits="userSpaceOnUse" x1="0" y1="-76" x2="0" y2="30">
          <stop offset="0" stopColor="#f3e6c2" />
          <stop offset=".5" stopColor="#d8bd80" />
          <stop offset="1" stopColor="#b59250" />
        </linearGradient>
        <filter id="wm-grain" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="4" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 .32  0 0 0 0 .24  0 0 0 0 .1  0 0 0 .5 0" result="g" />
          <feComposite in="g" in2="SourceAlpha" operator="in" result="gi" />
          <feBlend in="gi" in2="SourceGraphic" mode="multiply" />
        </filter>
      </defs>
      <g filter="url(#wm-grain)" fill="url(#wm-g)">
        <text x="0" y="0" fontSize="100" style={font}>V</text>
        {/* i: text cursor + sparkle */}
        <rect x="76.9" y="-50" width="14.9" height="50" rx="3" />
        <rect x="70.6" y="-50" width="27.5" height="7" rx="3.5" />
        <rect x="70.6" y="-7" width="27.5" height="7" rx="3.5" />
        <path d="M84.35 -77 C85.9 -69 88 -66.5 96.5 -65 C88 -63.5 85.9 -61 84.35 -53 C82.8 -61 80.7 -63.5 72.2 -65 C80.7 -66.5 82.8 -69 84.35 -77 Z" />
        {/* y: the tail bends down and hooks, like a pen stroke */}
        <path d="M106 -50 L126 6 M144 -50 L124 12 C118 27 110 31 99 27" fill="none" stroke="url(#wm-g)" strokeWidth="14.5" strokeLinecap="round" strokeLinejoin="round" />
        <text x="150.8" y="0" fontSize="100" style={font}>a</text>
        {/* second a: a single-storey "a" whose bowl holds three typing dots and with a small chat-bubble tail at its foot */}
        <path fillRule="evenodd" d="M233 -50 A25 25 0 1 1 232.99 -50 Z M233 -36 A11 11 0 1 0 233.01 -36 Z M227.5 -25 a2.6 2.6 0 1 0 0.01 0 Z M233.5 -25 a2.6 2.6 0 1 0 0.01 0 Z M239.5 -25 a2.6 2.6 0 1 0 0.01 0 Z" />
        <rect x="252" y="-50" width="14" height="50" rx="2" />
        <path d="M213 -10 L207 9 L231 -1 Z" />
        <text x="269.8" y="0" fontSize="100" style={font}>n</text>
      </g>
      <text className="wm__tag" x="110" y="-58" fontSize="10.5" textLength="206" lengthAdjust="spacing" style={{ fontFamily: 'var(--f-brand), Outfit, sans-serif', fontWeight: 600 }}>SOFTWARE &amp; AI STUDIO</text>
    </svg>
  );
}
