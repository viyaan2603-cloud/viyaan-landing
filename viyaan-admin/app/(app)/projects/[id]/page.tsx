import { notFound } from 'next/navigation';
import { addPayment, addTask, deletePayment, deleteProject, deleteTask, moveTask, setProjectStatus } from '@/app/actions';
import { requireAdmin } from '@/lib/auth';
import { day, inr, PROJECT_STATUS, TASK_STATUS } from '@/lib/format';

export const metadata = { title: 'Project' };

export default async function Project({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data: p } = await supabase.from('projects').select('*').eq('id', id).maybeSingle();
  if (!p) notFound();
  const [{ data: tasks }, { data: pays }, { data: client }] = await Promise.all([
    supabase.from('tasks').select('*').eq('project_id', id).order('created_at'),
    supabase.from('payments').select('*').eq('project_id', id).order('paid_on', { ascending: false }),
    p.client_id ? supabase.from('clients').select('name').eq('id', p.client_id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const paid = (pays ?? []).reduce((a, x) => a + Number(x.amount), 0);
  const due = Math.max(0, Number(p.quote_amount) - paid);
  return (
    <main className="t-pm">
      <p><a href="/projects">← All projects</a></p>
      <header className="pagehead"><h1>{p.name}</h1><p className="muted">{client?.name ?? 'No client'} · due {day(p.due_date)} · <span className={`pill p-${p.status}`}>{PROJECT_STATUS[p.status]}</span></p></header>
      <form action={setProjectStatus} className="row">
        <input type="hidden" name="id" value={p.id} />
        <label className="sr">Project status</label>
        <select name="status" defaultValue={p.status}>{Object.entries(PROJECT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <button className="btn">Save status</button>
      </form>

      <h2>Tasks</h2>
      <div className="board">
        {Object.entries(TASK_STATUS).map(([st, label]) => {
          const col = (tasks ?? []).filter((t) => t.status === st);
          return (
            <section key={st} aria-label={label} className="col">
              <h3>{label} <span className="muted">{col.length}</span></h3>
              {col.map((t) => (
                <div key={t.id} className="task">
                  <p>{t.title}</p>
                  {t.due_date && <p className="muted small">Due {day(t.due_date)}</p>}
                  <form action={moveTask} className="row">
                    <input type="hidden" name="id" value={t.id} /><input type="hidden" name="project_id" value={p.id} />
                    <label className="sr">Move to</label>
                    <select name="status" defaultValue={t.status}>{Object.entries(TASK_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                    <button className="link">Move</button>
                  </form>
                  <form action={deleteTask}><input type="hidden" name="id" value={t.id} /><input type="hidden" name="project_id" value={p.id} /><button className="link danger" aria-label={'Delete task ' + t.title}>Delete</button></form>
                </div>))}
              {!col.length && <p className="muted small">Nothing here.</p>}
            </section>);
        })}
      </div>
      <form action={addTask} className="row spaced">
        <input type="hidden" name="project_id" value={p.id} />
        <label>New task<input name="title" required maxLength={200} placeholder="What needs doing?" /></label>
        <label>Due<input name="due_date" type="date" /></label>
        <button className="btn dark">Add task</button>
      </form>

      <h2>Money</h2>
      <p>Agreed {inr(p.quote_amount)} · received {inr(paid)} · <b>due {inr(due)}</b></p>
      {!!pays?.length && (
        <table className="list">
          <thead><tr><th>Date</th><th>Amount</th><th>Note</th><th><span className="sr">Remove</span></th></tr></thead>
          <tbody>{pays.map((x) => (
            <tr key={x.id}><td>{day(x.paid_on)}</td><td>{inr(x.amount)}</td><td>{x.note || '—'}</td>
              <td><form action={deletePayment}><input type="hidden" name="id" value={x.id} /><input type="hidden" name="project_id" value={p.id} /><button className="link danger">Delete</button></form></td></tr>))}</tbody>
        </table>)}
      <form action={addPayment} className="grid4">
        <input type="hidden" name="project_id" value={p.id} />
        <label>Payment received (₹)<input name="amount" inputMode="numeric" required /></label>
        <label>Date<input name="paid_on" type="date" /></label>
        <label>Note<input name="note" maxLength={300} placeholder="e.g. advance, UPI" /></label>
        <button className="btn">Record payment</button>
      </form>
      <p className="muted small">This only records money you have already received. No money moves through this software.</p>

      <form action={deleteProject} className="spaced"><input type="hidden" name="id" value={p.id} /><button className="link danger">Delete this project and its tasks and payments</button></form>
    </main>
  );
}
