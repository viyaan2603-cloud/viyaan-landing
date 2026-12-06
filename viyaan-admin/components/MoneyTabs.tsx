export default function MoneyTabs({ on }: { on: 'docs' | 'expenses' | 'settings' }) {
  const t = [['docs', '/billing', 'Quotes and invoices'], ['expenses', '/billing/expenses', 'Expenses'], ['settings', '/billing/settings', 'Business details']] as const;
  return <div className="tabs" aria-label="Money">{t.map(([k, href, label]) => <a key={k} href={href} aria-current={on === k ? 'page' : undefined}>{label}</a>)}</div>;
}
