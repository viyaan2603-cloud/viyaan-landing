import type { ReactNode } from 'react';

// Turns plain admin text into safe markup: blank line = new paragraph, [label](/path) = link.
// Only site paths and https addresses become links, and nothing is ever inserted as raw HTML.
export function Rich({ text }: { text: string }) {
  return <>{text.split(/\n{2,}/).map((para, i) => <p key={i}>{inline(para)}</p>)}</>;
}

function inline(s: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]{1,80})\]\(((?:\/[^\s)]*)|(?:https:\/\/[^\s)]+))\)/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    const ext = m[2].startsWith('https://');
    out.push(<a key={k++} href={m[2]} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{m[1]}</a>);
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}
