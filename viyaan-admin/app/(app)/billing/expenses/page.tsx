import { addExpense, deleteExpense } from '@/app/actions';
import MoneyTabs from '@/components/MoneyTabs';
import { requireAdmin } from '@/lib/auth';
import { day, inr } from '@/lib/format';
import { EXPENSE_CATEGORY } from '@/lib/money';

export const metadata = { title: 'Expenses' };

export default async function Expenses() {
  const { supabase } = await requireAdmin();
  const [{ data: rows }, { data: projects }] = await Promise.all([
    supabase.from('expenses').select('*').order('spent_on', { ascending: false }).limit(300),
    supabase.from('projects').select('id,name').order('created_at', { ascending: false }),
  ]);
  const pname = new Map((projects ?? []).map((p) => [p.id, p.name]));
  const month = new Date().toISOString().slice(0, 7);
  const sum = (f: (r: NonNullable<typeof rows>[number]) => boolean) => (rows ?? []).filter(f).reduce((a, r) => a + Number(r.amount), 0);
  return (
    <main>
      <header className="pagehead"><span className="eyebrow">Money</span><h1>Expenses</h1><p className="muted">What you spend to run the studio and deliver projects: domains, hosting, tools.</p></header>
      <MoneyTabs on="expenses" />
      <section className="figs" aria-label="Summary">
        <div className="fig dark"><h2>Spent this month</h2><p className="big">{inr(sum((r) => r.spent_on.startsWith(month)))}</p></div>
        <div className="fig"><h2>Spent in total</h2><p className="big">{inr(sum(() => true))}</p></div>
        <div className="fig"><h2>Not tied to a project</h2><p className="big">{inr(sum((r) => !r.project_id))}</p><span>studio running costs</span></div>
      </section>
      {!rows?.length ? <div className="empty"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16v12H4zM4 7l2-3h12l2 3M9 13h6" /></svg><b>No expenses yet</b>Add what you spend below.</div> : (
        <table className="list">
          <thead><tr><th>Date</th><th>What</th><th>Type</th><th>Project</th><th>Amount</th><th><span className="sr">Remove</span></th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.id}><td>{day(r.spent_on)}</td><td>{r.title}</td><td>{EXPENSE_CATEGORY[r.category]}</td><td>{r.project_id ? <a href={`/projects/${r.project_id}`}>{pname.get(r.project_id) ?? 'Project'}</a> : '—'}</td><td>{inr(r.amount)}</td>
              <td><form action={deleteExpense}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="project_id" value={r.project_id ?? ''} /><button className="link danger" aria-label={'Delete ' + r.title}>Delete</button></form></td></tr>))}</tbody>
        </table>)}
      <h2>Add an expense</h2>
      <form action={addExpense} className="grid4">
        <input type="hidden" name="back" value="/billing/expenses" />
        <label>What<input name="title" required maxLength={160} placeholder="e.g. Domain for the bakery site" /></label>
        <label>Amount (₹)<input name="amount" inputMode="decimal" required /></label>
        <label>Type<select name="category" defaultValue="other">{Object.entries(EXPENSE_CATEGORY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>Project<select name="project_id" defaultValue=""><option value="">None (studio cost)</option>{(projects ?? []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <label>Date<input name="spent_on" type="date" /></label>
        <button className="btn dark">Add expense</button>
      </form>
    </main>
  );
}
