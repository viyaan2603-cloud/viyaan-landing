import { requireAdmin } from '@/lib/auth';
import { ENQUIRY_STATUS } from '@/lib/format';

export const metadata = { title: 'Insights' };
const PERIODS: Record<string, [string, number]> = { '30': ['Last 30 days', 30], '90': ['Last 3 months', 90], '365': ['Last 12 months', 365] };

export default async function Insights({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const { supabase } = await requireAdmin();
  const { p } = await searchParams;
  const key = p && PERIODS[p] ? p : '90';
  const days = PERIODS[key][1];
  const since = new Date(Date.now() - days * 86400000);
  const { data } = await supabase.from('enquiries').select('created_at,status,need').gte('created_at', since.toISOString()).limit(5000);
  const rows = data ?? [];
  const won = rows.filter((r) => r.status === 'won').length;
  const lost = rows.filter((r) => r.status === 'lost').length;
  const open = rows.length - won - lost;
  const rate = won + lost ? Math.round((won / (won + lost)) * 100) + '%' : '—';
  const byNeed = new Map<string, number>();
  rows.forEach((r) => byNeed.set(r.need || 'Not said', (byNeed.get(r.need || 'Not said') ?? 0) + 1));
  const needs = [...byNeed.entries()].sort((a, b) => b[1] - a[1]);
  const bucket = days <= 30 ? 'day' : 'month';
  const counts = new Map<string, number>();
  rows.forEach((r) => { const d = new Date(r.created_at); const k = bucket === 'day' ? d.toISOString().slice(0, 10) : d.toISOString().slice(0, 7); counts.set(k, (counts.get(k) ?? 0) + 1); });
  const series = [...counts.entries()].sort();
  const max = Math.max(1, ...series.map((s) => s[1]));
  return (
    <main>
      <header className="pagehead"><span className="eyebrow">Viyaan</span><h1>Insights</h1><p className="muted">Counts from your own enquiries. Visitor numbers come from Cloudflare Web Analytics, once the site is live.</p></header>
      <div className="tabs" aria-label="Period">{Object.entries(PERIODS).map(([k, [label]]) => <a key={k} href={`/insights?p=${k}`} aria-current={key === k ? 'page' : undefined}>{label}</a>)}</div>
      <section className="figs" aria-label="Key figures">
        <div className="fig"><h2>Enquiries received</h2><p className="big">{rows.length}</p></div>
        <div className="fig"><h2>Won</h2><p className="big">{won}</p></div>
        <div className="fig"><h2>Lost</h2><p className="big">{lost}</p></div>
        <div className="fig"><h2>Win rate</h2><p className="big">{rate}</p><span>{open} still open</span></div>
      </section>
      <h2>Enquiries over time</h2>
      {!series.length ? <p className="empty">Nothing in this period yet.</p> : (
        <ol className="bars" aria-label="Enquiries over time">{series.map(([k, v]) => (
          <li key={k}><span className="bar" style={{ height: `${Math.max(6, (v / max) * 100)}%` }} /><b>{v}</b><span className="muted small">{new Date(k.length === 7 ? k + '-01' : k).toLocaleDateString('en-IN', k.length === 7 ? { month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' })}</span></li>))}</ol>)}
      <h2>What they asked for</h2>
      {!needs.length ? <p className="empty">Nothing in this period yet.</p> : (
        <table className="list"><thead><tr><th>Service</th><th>Enquiries</th></tr></thead><tbody>{needs.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>)}
      <h2>By status</h2>
      <table className="list"><tbody>{Object.entries(ENQUIRY_STATUS).map(([k, v]) => <tr key={k}><td>{v}</td><td>{rows.filter((r) => r.status === k).length}</td></tr>)}</tbody></table>
    </main>
  );
}
