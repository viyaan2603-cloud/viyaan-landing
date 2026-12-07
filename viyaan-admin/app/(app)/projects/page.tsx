import { addProject } from '@/app/actions';
import ProjectTabs from '@/components/ProjectTabs';
import { requireAdmin } from '@/lib/auth';
import { day, daysLeft, inr, PRIORITY, PROJECT_STATUS } from '@/lib/format';

export const metadata = { title: 'Projects' };

export default async function Projects({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { supabase } = await requireAdmin();
  const { s } = await searchParams;
  const filter = s && (PROJECT_STATUS[s] || s === 'overdue') ? s : '';
  const isLate = (p: { status: string; due_date: string | null }) => p.status !== 'done' && (daysLeft(p.due_date) ?? 0) < 0;
  const [{ data: all }, { data: clients }, { data: tasks }] = await Promise.all([
    supabase.from('projects').select('id,name,status,quote_amount,due_date,client_id,priority').order('created_at', { ascending: false }),
    supabase.from('clients').select('id,name').order('name'),
    supabase.from('tasks').select('project_id,status'),
  ]);
  const rank: Record<string, number> = { high: 0, normal: 1, low: 2 };
  const list = (all ?? []).filter((p) => !filter || (filter === 'overdue' ? isLate(p) : p.status === filter)).sort((a, b) => (a.status === 'done' ? 1 : 0) - (b.status === 'done' ? 1 : 0) || rank[a.priority] - rank[b.priority] || (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999'));
  const cname = new Map((clients ?? []).map((c) => [c.id, c.name]));
  const total = all?.length ?? 0;
  const n = (st: string) => (all ?? []).filter((p) => p.status === st).length;
  const progress = (id: string) => { const t = (tasks ?? []).filter((x) => x.project_id === id); return t.length ? Math.round((t.filter((x) => x.status === 'done').length / t.length) * 100) : 0; };
  return (
    <main>
      <header className="pagehead"><span className="eyebrow">Delivery</span><h1>Projects</h1><p className="muted">Everything you are building, in one calm place.</p></header>
      <ProjectTabs on="projects" />
      <section className="figs five" aria-label="Summary">
        <a className="fig green" href="/projects"><h2>Total projects</h2><p className="big">{total}</p></a>
        <a className="fig" href="/projects?s=done"><h2>Finished</h2><p className="big">{n('done')}</p></a>
        <a className="fig" href="/projects?s=running"><h2>Running</h2><p className="big">{n('running')}</p></a>
        <a className="fig" href="/projects?s=pending"><h2>Pending</h2><p className="big">{n('pending')}</p></a>
        <a className="fig dark" href="/projects?s=overdue"><h2>Overdue</h2><p className="big">{(all ?? []).filter(isLate).length}</p></a>
      </section>
      {!list.length ? <div className="empty"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM4 10h16M10 10v9" /></svg><b>No projects{filter ? ' with this status' : ' yet'}</b>Add your first one below.</div> : (
        <div className="pcards">{list.map((p) => (
          <a key={p.id} className="pcard" href={`/projects/${p.id}`}>
            <header><h3>{p.name}</h3><span className={`pill p-${p.status}`}>{PROJECT_STATUS[p.status]}</span></header>
            <span className="muted small">{p.client_id ? cname.get(p.client_id) ?? 'No client' : 'No client yet'}</span>
            <div><div className="progress" role="progressbar" aria-label="Tasks done" aria-valuenow={progress(p.id)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: progress(p.id) + '%' }} /></div>
              <div className="meta"><span>{progress(p.id)}% of tasks done</span><span>{inr(p.quote_amount)}</span></div></div>
            <span className={'muted small' + (isLate(p) ? ' late' : '')}>Due {day(p.due_date)}{isLate(p) ? ' · overdue' : ''}{p.priority === 'high' ? ' · High priority' : ''}</span>
          </a>))}</div>
      )}
      <h2>Add a project</h2>
      <form action={addProject} className="grid4">
        <label>Project name<input name="name" required maxLength={160} /></label>
        <label>Client<select name="client_id" defaultValue=""><option value="">No client yet</option>{(clients ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label>Agreed price (₹)<input name="quote_amount" inputMode="numeric" placeholder="0" /></label>
        <label>Due date<input name="due_date" type="date" /></label>
        <button className="btn dark">Add project</button>
      </form>
    </main>
  );
}
