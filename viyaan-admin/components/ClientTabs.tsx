export default function ClientTabs({ on }: { on: 'clients' | 'renewals' }) {
  return (
    <div className="tabs" aria-label="Clients">
      <a href="/clients" aria-current={on === 'clients' ? 'page' : undefined}>Clients</a>
      <a href="/clients/renewals" aria-current={on === 'renewals' ? 'page' : undefined}>Renewals</a>
    </div>
  );
}
