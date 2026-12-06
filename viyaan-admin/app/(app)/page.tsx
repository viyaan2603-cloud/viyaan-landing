import { requireAdmin } from '@/lib/auth';
import { inr, monthStart } from '@/lib/format';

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

  return (
    <main className="t-crm">
      <header className="pagehead"><h1>Dashboard</h1><p className="muted">Where your enquiries, projects and money stand today.</p></header>
      <section aria-label="Sales" className="figs">
        <a className="fig dark" href="/enquiries?s=new"><h2>New enquiries</h2><p className="big">{fresh}</p><span>waiting for a reply</span></a>
        <a className="fig" href="/enquiries?s=won"><h2>Won this month</h2><p className="big">{wonMonth}</p><span>{lostMonth} lost</span></a>
        <div className="fig"><h2>Win rate</h2><p className="big">{rate}</p><span>won of decided, this month</span></div>
        <a className="fig" href="/projects"><h2>Received this month</h2><p className="big">{inr(received)}</p><span>{inr(due)} still due on open projects</span></a>
      </section>
      <section aria-label="Projects" className="figs t-pm-inline">
        <a className="fig green" href="/projects?s=running"><h2>Running projects</h2><p className="big">{running}</p></a>
        <a className="fig" href="/projects?s=pending"><h2>Pending projects</h2><p className="big">{pending}</p></a>
        <a className="fig" href="/projects?s=done"><h2>Finished projects</h2><p className="big">{doneP}</p></a>
        <a className="fig" href="/projects"><h2>Open tasks</h2><p className="big">{openTasks}</p></a>
      </section>
      <p className="muted small">Numbers come only from what you have entered. Nothing here is estimated.</p>
    </main>
  );
}
