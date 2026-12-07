import { requireAdmin } from '@/lib/auth';
import { ENQUIRY_STATUS, inr, sourceOf } from '@/lib/format';

export const metadata = { title: 'Insights' };
const PERIODS: Record<string, [string, number]> = { '30': ['Last 30 days', 30], '90': ['Last 3 months', 90], '365': ['Last 12 months', 365] };

export default async function Insights({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const { supabase } = await requireAdmin();
  const { p } = await searchParams;
  const key = p && PERIODS[p] ? p : '90';
  const days = PERIODS[key][1];
  const since = new Date(Date.now() - days * 86400000);
  const sinceDay = since.toISOString().slice(0, 10);
  const [{ data: payRows }, { data: expRows }] = await Promise.all([
    supabase.from('payments').select('amount,paid_on').gte('paid_on', sinceDay).limit(5000),
    supabase.from('expenses').select('amount,spent_on').gte('spent_on', sinceDay).limit(5000),
  ]);
  const income = (payRows ?? []).reduce((a, r) => a + Number(r.amount), 0);
  const spentAll = (expRows ?? []).reduce((a, r) => a + Number(r.amount), 0);
  const EV = ['view', 'demo_click', 'call_click', 'whatsapp_click', 'sample_open', 'chat_start', 'chat_done'] as const;
  const [counts5, { data: viewRows }] = await Promise.all([
    Promise.all(EV.map((e) => supabase.from('site_events').select('id', { count: 'exact', head: true }).eq('event', e).gte('created_at', since.toISOString()))),
    supabase.from('site_events').select('path,ref,utm,device,created_at').eq('event', 'view').gte('created_at', since.toISOString()).limit(20000),
  ]);
  const ev = Object.fromEntries(EV.map((e, i) => [e, counts5[i].count ?? 0])) as Record<(typeof EV)[number], number>;
  const tally = (key: (r: { path: string; ref: string | null; utm: string | null; device: string | null }) => string) => {
    const m = new Map<string, number>();
    (viewRows ?? []).forEach((r) => { const k = key(r); m.set(k, (m.get(k) ?? 0) + 1); });
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };
  const topPages = tally((r) => r.path).slice(0, 8);
  const topSources = tally((r) => r.ref || 'Direct or unknown').slice(0, 8);
  const topCampaigns = tally((r) => r.utm || '').filter(([k]) => k).slice(0, 8);
  const devices = tally((r) => r.device || 'Not recorded');
  const viewsByDay = new Map<string, number>();
  (viewRows ?? []).forEach((r) => { const k = String(r.created_at).slice(0, 10); viewsByDay.set(k, (viewsByDay.get(k) ?? 0) + 1); });
  const viewSeries = [...viewsByDay.entries()].sort().slice(-30);
  const vmax = Math.max(1, ...viewSeries.map((x) => x[1]));
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) + '%' : '—');
  const demoRate = ev.view ? ((ev.demo_click / ev.view) * 100).toFixed(1) + '%' : '—';
  const { data } = await supabase.from('enquiries').select('created_at,status,need,message').gte('created_at', since.toISOString()).limit(5000);
  const rows = data ?? [];
  const won = rows.filter((r) => r.status === 'won').length;
  const lost = rows.filter((r) => r.status === 'lost').length;
  const open = rows.length - won - lost;
  const rate = won + lost ? Math.round((won / (won + lost)) * 100) + '%' : '—';
  const byNeed = new Map<string, number>();
  rows.forEach((r) => byNeed.set(r.need || 'Not said', (byNeed.get(r.need || 'Not said') ?? 0) + 1));
  const srcCount = new Map<string, number>();
  rows.forEach((r) => srcCount.set(sourceOf(r.message), (srcCount.get(sourceOf(r.message)) ?? 0) + 1));
  const bySource = [...srcCount.entries()].sort((a, b) => b[1] - a[1]);
  const needs = [...byNeed.entries()].sort((a, b) => b[1] - a[1]);
  const bucket = days <= 30 ? 'day' : 'month';
  const counts = new Map<string, number>();
  rows.forEach((r) => { const d = new Date(r.created_at); const k = bucket === 'day' ? d.toISOString().slice(0, 10) : d.toISOString().slice(0, 7); counts.set(k, (counts.get(k) ?? 0) + 1); });
  const series = [...counts.entries()].sort();
  const max = Math.max(1, ...series.map((s) => s[1]));
  return (
    <main>
      <header className="pagehead"><span className="eyebrow">Viyaan</span><h1>Insights</h1><p className="muted">Your enquiries, money, and what visitors do on the website. Website counts hold no names, IP addresses or cookies: only the page, the time, the site that sent them, a campaign tag and whether it was a phone or a computer.</p></header>
      <div className="tabs" aria-label="Period">{Object.entries(PERIODS).map(([k, [label]]) => <a key={k} href={`/insights?p=${k}`} aria-current={key === k ? 'page' : undefined}>{label}</a>)}</div>
      <section className="figs" aria-label="Key figures">
        <div className="fig"><h2>Enquiries received</h2><p className="big">{rows.length}</p></div>
        <div className="fig"><h2>Won</h2><p className="big">{won}</p></div>
        <div className="fig"><h2>Lost</h2><p className="big">{lost}</p></div>
        <div className="fig"><h2>Win rate</h2><p className="big">{rate}</p><span>{open} still open</span></div>
      </section>
      <h2>Visitors and demo taps</h2>
      <section className="figs" aria-label="Website visitors">
        <div className="fig"><h2>Page views</h2><p className="big">{ev.view}</p></div>
        <div className="fig dark"><h2>“Get your free demo” taps</h2><p className="big">{ev.demo_click}</p><span>{demoRate} of page views</span></div>
        <div className="fig"><h2>“Call now” taps</h2><p className="big">{ev.call_click}</p></div>
        <div className="fig"><h2>WhatsApp taps</h2><p className="big">{ev.whatsapp_click}</p></div>
        <div className="fig"><h2>Samples opened</h2><p className="big">{ev.sample_open}</p></div>
      </section>
      <h2>Views per day</h2>
      {!viewSeries.length ? <p className="empty">No page views in this period yet.</p> : (
        <ol className="bars" aria-label="Page views per day">{viewSeries.map(([k, v]) => (
          <li key={k}><span className="bar" style={{ height: `${Math.max(6, (v / vmax) * 100)}%` }} /><b>{v}</b><span className="muted small">{new Date(k).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span></li>))}</ol>)}
      <h2>From view to client</h2>
      <p className="muted small">Each step as a share of the one before. Counts only, no names. “Finished chat” counts chats that were saved as an enquiry.</p>
      <table className="list"><thead><tr><th>Step</th><th>People</th><th>Of the step before</th></tr></thead><tbody>
        <tr><td>Viewed a page</td><td>{ev.view}</td><td>—</td></tr>
        <tr><td>Started the chat</td><td>{ev.chat_start}</td><td>{pct(ev.chat_start, ev.view)}</td></tr>
        <tr><td>Finished the chat</td><td>{ev.chat_done}</td><td>{pct(ev.chat_done, ev.chat_start)}</td></tr>
        <tr><td>Enquiries received (all channels)</td><td>{rows.length}</td><td>—</td></tr>
        <tr><td>Won</td><td>{won}</td><td>{pct(won, rows.length)}</td></tr>
      </tbody></table>
      <section className="two">
        <div>
          <h2>Where visitors came from</h2>
          {topSources.length ? <table className="list"><thead><tr><th>Website</th><th>Views</th></tr></thead><tbody>{topSources.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table> : <p className="empty">Nothing yet.</p>}
          {topCampaigns.length > 0 && <><h2>Campaign tags</h2><table className="list"><tbody>{topCampaigns.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table></>}
        </div>
        <div>
          <h2>Devices</h2>
          {devices.length ? <table className="list"><tbody>{devices.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v} · {pct(v, ev.view)}</td></tr>)}</tbody></table> : <p className="empty">Nothing yet.</p>}
          <h2>Most viewed pages</h2>
          {topPages.length ? <table className="list"><tbody>{topPages.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table> : <p className="empty">Nothing yet.</p>}
        </div>
      </section>
      <h2>Where enquiries came from</h2>
      <table className="list"><tbody>{bySource.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>
      <h2>Money in this period</h2>
      <section className="figs" aria-label="Money">
        <div className="fig green"><h2>Received</h2><p className="big">{inr(income)}</p><span>payments you recorded</span></div>
        <div className="fig"><h2>Spent</h2><p className="big">{inr(spentAll)}</p><span>expenses you recorded</span></div>
        <div className="fig dark"><h2>Profit</h2><p className="big">{inr(income - spentAll)}</p><span>received minus spent</span></div>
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
