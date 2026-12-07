'use client';

import { usePathname } from 'next/navigation';
import { logout } from '@/app/actions';
import Lockup from './Logo';

const P = {
  dash: 'M3 12l9-8 9 8M5 10v10h14V10',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  users: 'M16 20v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M10 10a3 3 0 100-6 3 3 0 000 6zM20 20v-2a3 3 0 00-2-2.8M16 4.2a3 3 0 010 5.6',
  proj: 'M4 5h16v14H4zM4 10h16M10 10v9',
  doc: 'M7 3h8l4 4v14H7zM14 3v5h5M10 13h6M10 17h6',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  money: 'M3 7h18v12H3zM3 11h18M7 15h3',
  bell: 'M6 9a6 6 0 0112 0c0 6 2 7 2 7H4s2-1 2-7zM10 20a2 2 0 004 0',
};
const links = [
  ['/', 'Today', P.dash],
  ['/enquiries', 'Enquiries', P.mail],
  ['/clients', 'Clients', P.users],
  ['/projects', 'Projects', P.proj],
  ['/billing', 'Money', P.money],
  ['/content', 'Content', P.doc],
  ['/insights', 'Insights', P.chart],
  ['/alerts', 'Alerts', P.bell],
] as const;

export default function Nav({ email }: { email: string }) {
  const path = usePathname();
  const on = (h: string) => (h === '/' ? path === '/' : path.startsWith(h));
  return (
    <nav className="nav" aria-label="Main">
      <a className="brand" href="/" aria-label="Viyaan Software & AI Studio admin, dashboard"><Lockup /></a>
      <p className="navlabel">Workspace</p>
      <ul>{links.slice(0, 5).map(([href, label, d]) => (
        <li key={href}><a href={href} aria-current={on(href) ? 'page' : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg><span>{label}</span></a></li>))}</ul>
      <p className="navlabel">Website</p>
      <ul>{links.slice(5).map(([href, label, d]) => (
        <li key={href}><a href={href} aria-current={on(href) ? 'page' : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg><span>{label}</span></a></li>))}</ul>
      <form action={logout} className="who">
        <span className="avatar" aria-hidden="true">{(email[0] || 'V').toUpperCase()}</span>
        <span className="col1"><span className="muted" title={email}>{email}</span><span><a className="link" href="/security">Security</a> · <button className="link">Sign out</button></span></span>
      </form>
    </nav>
  );
}
