import { requireAdmin } from '@/lib/auth';
import { day, ENQUIRY_STATUS, inr, monthStart } from '@/lib/format';

export const metadata = { title: 'Dashboard' };

export default async function Dashboard() {
  const { supabase } = await requireAdmin();
  const from = monthStart();
  const count = async (table: string, f?: (q: any) => any) => {
    let q: any = supabase.from(table).select('id', { count: 'exact', head: true });
    if (f) q = f(q);
    const { count: c } = await q;
    return c ?? 0;
  };
  const [fresh, wonMonth, lostMonth, running, pending, doneP, openTasks] = await Promise.all([
    count('enquiries', (q) => q.eq('status', 'new')),
    count('enquiries', (q) => q.eq('status', 'won').gte('created_at', from)),
    count('enquiries', (q) => q.eq('status', 'lost').gte('created_at', from)),
    count('projects', (q) => q.eq('status', 'running')),
    count('projects', (q) => q.eq('status', 'pending')),
    count('projects', (q) => q.eq('status', 'done')),
    count('tasks', (q) => q.neq('status', 'done')),
  ]);
  const [{ data: pays }, { data: projs }, { data: allPays }] = await Promise.all([
    supabase.from('payments').select('amount').gte('paid_on', from.slice(0, 10)),
    supabase.from('projects').select('id,quote_amount').neq('status', 'done'),
    supabase.from('payments').select('amount,project_id'),
  ]);
  const received = (pays ?? []).reduce((a, p) => a + Number(p.amount), 0);
  const ids = new Set((projs ?? []).map((p) => p.id));
  const quoted = (projs ?? []).reduce((a, p) => a + Number(p.quote_amount), 0);
  const paidOnOpen = (allPays ?? []).filter((p) => ids.has(p.project_id)).reduce((a, p) => a + Number(p.amount), 0);
  const due = Math.max(0, quoted - paidOnOpen);
  const decided = wonMonth + lostMonth;
  const rate = decided ? Math.round((wonMonth / decided) * 100) + '%' : '—';

  const { data: recent } = await supabase.from('enquiries').select('id,created_at,name,need,status').order('created_at', { ascending: false }).limit(5);
  const since = new Date(); since.setMonth(since.getMonth() - 5, 1); since.setHours(0, 0, 0, 0);
  const { data: six } = await supabase.from('enquiries').select('created_at').gte('created_at', since.toISOString()).limit(5000);
  const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(since); d.setMonth(since.getMonth() + i); return { k: d.getFullYear() + '-' + d.getMonth(), label: d.toLocaleDateString('en-IN', { month: 'short' }), n: 0 }; });
  (six ?? []).forEach((r) => { const d = new Date(r.created_at); const m = months.find((x) => x.k === d.getFullYear() + '-' + d.getMonth()); if (m) m.n++; });
  const top = Math.max(1, ...months.map((m) => m.n));
  const hour = Number(new Date().toLocaleString('en-IN', { hour: 'numeric', hour12: false, timeZone: 'Asia/Kolkata' }));
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const initials = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

  return (
    <main>
      <header className="pagehead"><span className="eyebrow">Overview</span><h1 className="greet">{hello}. <em>Here is today.</em></h1><p className="muted">Where your enquiries, projects and money stand.</p></header>
      <section aria-label="Sales" className="figs">
        <a className="fig dark" href="/enquiries?s=new"><h2>New enquiries</h2><p className="big">{fresh}</p><span>waiting for a reply</span></a>
        <a className="fig" href="/enquiries?s=won"><h2>Won this month</h2><p className="big">{wonMonth}</p><span>{lostMonth} lost</span></a>
        <div className="fig"><h2>Win rate</h2><p className="big">{rate}</p><span>won of decided, this month</span></div>
        <a className="fig green" href="/projects"><h2>Received this month</h2><p className="big">{inr(received)}</p><span>{inr(due)} still due on open projects</span></a>
      </section>
      <div className="dash">
        <section className="panel" aria-label="Recent enquiries">
          <h2>Latest enquiries <a href="/enquiries">See all</a></h2>
          {!recent?.length ? <p className="muted">Nothing yet. New enquiries from your website appear here.</p> : (
            <ul className="feed">{recent.map((e) => (
              <li key={e.id}><span className="avatar" aria-hidden="true">{initials(e.name)}</span>
                <span className="grow"><a href={`/enquiries/${e.id}`}>{e.name}</a><small>{e.need ?? 'No service chosen'} · {day(e.created_at)}</small></span>
                <span className={`pill s-${e.status}`}>{ENQUIRY_STATUS[e.status]}</span></li>))}</ul>)}
        </section>
        <div style={{ display: 'grid', gap: 20 }}>
          <section className="panel" aria-label="Enquiries by month">
            <h2>Enquiries, last 6 months</h2>
            <ol className="mini">{months.map((m) => (
              <li key={m.k}><b>{m.n}</b><span className="bar" style={{ height: `${Math.max(4, (m.n / top) * 80)}%` }} /><span>{m.label}</span></li>))}</ol>
          </section>
          <section className="panel" aria-label="Projects">
            <h2>Projects <a href="/projects">Open</a></h2>
            <ul className="feed">
              <li><span className="grow">Running</span><b>{running}</b></li>
              <li><span className="grow">Pending</span><b>{pending}</b></li>
              <li><span className="grow">Finished</span><b>{doneP}</b></li>
              <li><span className="grow">Open tasks</span><b>{openTasks}</b></li>
            </ul>
          </section>
        </div>
      </div>
      <p className="muted small spaced">Numbers come only from what you have entered. Nothing here is estimated.</p>
    </main>
  );
}
