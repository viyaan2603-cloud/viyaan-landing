import { logout } from '@/app/actions';

const links = [
  ['/', 'Dashboard'],
  ['/enquiries', 'Enquiries'],
  ['/clients', 'Clients'],
  ['/projects', 'Projects'],
  ['/content', 'Content'],
  ['/insights', 'Insights'],
] as const;

export default function Nav({ email }: { email: string }) {
  return (
    <nav className="nav" aria-label="Main">
      <a className="brand" href="/">Viyaan</a>
      <ul>{links.map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
      <form action={logout} className="who"><span className="muted" title={email}>{email}</span><button className="link">Sign out</button></form>
    </nav>
  );
}
