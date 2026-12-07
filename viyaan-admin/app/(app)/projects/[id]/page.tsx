import { notFound } from 'next/navigation';
import { addExpense, addMilestone, addPayment, createDocument, deleteExpense, addTask, deleteMilestone, deletePayment, deleteProject, deleteTask, moveTask, saveProjectDetails, setProjectStatus, toggleMilestone } from '@/app/actions';
import { requireAdmin } from '@/lib/auth';
import { day, daysLeft, fill, inr, PRIORITY, PROJECT_STATUS, TASK_STATUS, waLink } from '@/lib/format';
import { DOC_KIND, DOC_STATUS, EXPENSE_CATEGORY } from '@/lib/money';

export const metadata = { title: 'Project' };

export default async function Project({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data: p } = await supabase.from('projects').select('*').eq('id', id).maybeSingle();
  if (!p) notFound();
  const [{ data: tasks }, { data: pays }, { data: client }, { data: miles }, { data: tpls }, { data: exps }, { data: docs }] = await Promise.all([
    supabase.from('tasks').select('*').eq('project_id', id).order('created_at'),
    supabase.from('payments').select('*').eq('project_id', id).order('paid_on', { ascending: false }),
    p.client_id ? supabase.from('clients').select('name,phone').eq('id', p.client_id).maybeSingle() : Promise.resolve({ data: null }),
    supabase.from('milestones').select('*').eq('project_id', id).order('due_date', { ascending: true, nullsFirst: false }).order('created_at'),
    supabase.from('message_templates').select('id,title,body').eq('kind', 'project').order('position').order('created_at'),
    supabase.from('expenses').select('*').eq('project_id', id).order('spent_on', { ascending: false }),
    supabase.from('documents').select('id,kind,number,status').eq('project_id', id).order('created_at', { ascending: false }),
  ]);
  const paid = (pays ?? []).reduce((a, x) => a + Number(x.amount), 0);
  const due = Math.max(0, Number(p.quote_amount) - paid);
  const order = Object.keys(TASK_STATUS);
  const pct = Number(p.quote_amount) > 0 ? Math.min(100, Math.round((paid / Number(p.quote_amount)) * 100)) : 0;
  const vars = { name: (client?.name ?? 'there').split(/\s+/)[0], project: p.name, amount_due: inr(due), due_date: p.due_date ? day(p.due_date) : 'to be agreed' };
  const spent = (exps ?? []).reduce((a, x) => a + Number(x.amount), 0);
  const left = daysLeft(p.due_date);
  const late = p.status !== 'done' && left !== null && left < 0;
  const mdone = (miles ?? []).filter((m) => m.done).length;
  const tdone = (tasks ?? []).filter((t) => t.status === 'done').length;
  return (
    <main>
      <p><a href="/projects">← All projects</a></p>
      <header className="pagehead"><span className="eyebrow">Viyaan</span><h1>{p.name}</h1><p className="muted">{client?.name ?? 'No client'} · due {day(p.due_date)}{late ? <> · <span className="late">{-left!} day{left === -1 ? '' : 's'} overdue</span></> : left !== null && left >= 0 && p.status !== 'done' ? ` · ${left === 0 ? 'due today' : left + ' day' + (left === 1 ? '' : 's') + ' left'}` : ''} · <span className={`pill p-${p.status}`}>{PROJECT_STATUS[p.status]}</span> <span className={`pill pr-${p.priority}`}>{PRIORITY[p.priority]} priority</span></p></header>
      <div className="row" style={{ marginBottom: 18 }}><a className="btn gold" href={`/print/contract/${p.id}`} target="_blank" rel="noopener">Make the agreement to sign</a></div>
      {(p.live_url || p.repo_url) && <div className="row" style={{ marginBottom: 12 }}>{p.live_url && <a className="btn gold" href={p.live_url} target="_blank" rel="noopener noreferrer">Open live site</a>}{p.repo_url && <a className="btn" href={p.repo_url} target="_blank" rel="noopener noreferrer">Open code</a>}</div>}
      <form action={setProjectStatus} className="row">
        <input type="hidden" name="id" value={p.id} />
        <select name="status" aria-label="Project status" defaultValue={p.status}>{Object.entries(PROJECT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <button className="btn">Save status</button>
      </form>

      <h2>Details</h2>
      <form action={saveProjectDetails} className="stack">
        <input type="hidden" name="id" value={p.id} />
        <label>What are we building?<textarea name="description" rows={4} maxLength={4000} defaultValue={p.description} placeholder="Scope, what the client asked for, anything agreed" /></label>
        <div className="fields">
          <label>Start date<input name="start_date" type="date" defaultValue={p.start_date ?? ''} /></label>
          <label>Due date<input name="due_date" type="date" defaultValue={p.due_date ?? ''} /></label>
          <label>Priority<select name="priority" defaultValue={p.priority}>{Object.entries(PRIORITY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        </div>
        <div className="fields">
          <label>Live site address<input name="live_url" type="url" maxLength={300} defaultValue={p.live_url ?? ''} placeholder="https://" /></label>
          <label>Code address<input name="repo_url" type="url" maxLength={300} defaultValue={p.repo_url ?? ''} placeholder="https://github.com/…" /></label>
        </div>
        <label>Notes for this project<textarea name="notes" rows={5} maxLength={8000} defaultValue={p.notes} placeholder="Passwords go in a password manager, not here. Decisions, calls, what to do next." /></label>
        <button className="btn dark">Save details</button>
      </form>

      <h2>Milestones <span className="muted small">{mdone} of {(miles ?? []).length} done</span></h2>
      {!!miles?.length && <ul className="miles">{miles.map((m) => { const ml = daysLeft(m.due_date); return (
        <li key={m.id} className={m.done ? 'done' : ''}>
          <form action={toggleMilestone}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="project_id" value={p.id} /><button className="chip go" name="done" value={m.done ? '0' : '1'} aria-label={(m.done ? 'Mark not done: ' : 'Mark done: ') + m.title}>{m.done ? '✓ Done' : 'Mark done'}</button></form>
          <span className="mtitle">{m.title}</span>
          <span className={'muted small' + (!m.done && ml !== null && ml < 0 ? ' late' : '')}>{m.due_date ? day(m.due_date) + (!m.done && ml !== null && ml < 0 ? ' · overdue' : '') : 'No date'}</span>
          <form action={deleteMilestone}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="project_id" value={p.id} /><button className="chip del" aria-label={'Delete milestone ' + m.title}>Delete</button></form>
        </li>); })}</ul>}
      <form action={addMilestone} className="row spaced">
        <input type="hidden" name="project_id" value={p.id} />
        <label>New milestone<input name="title" required maxLength={200} placeholder="e.g. First design shown to client" /></label>
        <label>Date<input name="due_date" type="date" /></label>
        <button className="btn dark">Add milestone</button>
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
                  <div className="tactions">
                    {order.indexOf(st) > 0 && <form action={moveTask}><input type="hidden" name="id" value={t.id} /><input type="hidden" name="project_id" value={p.id} /><button className="chip" name="status" value={order[order.indexOf(st) - 1]} aria-label={`Move ${t.title} back to ${TASK_STATUS[order[order.indexOf(st) - 1]]}`}>← {TASK_STATUS[order[order.indexOf(st) - 1]]}</button></form>}
                    {order.indexOf(st) < order.length - 1 && <form action={moveTask}><input type="hidden" name="id" value={t.id} /><input type="hidden" name="project_id" value={p.id} /><button className="chip go" name="status" value={order[order.indexOf(st) + 1]} aria-label={`Move ${t.title} on to ${TASK_STATUS[order[order.indexOf(st) + 1]]}`}>{TASK_STATUS[order[order.indexOf(st) + 1]]} →</button></form>}
                    <form action={deleteTask}><input type="hidden" name="id" value={t.id} /><input type="hidden" name="project_id" value={p.id} /><button className="chip del" aria-label={'Delete task ' + t.title}>Delete</button></form>
                  </div>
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
      <div className="panel money"><div className="mrow"><div><span className="muted small">Agreed</span><b>{inr(p.quote_amount)}</b></div><div><span className="muted small">Received</span><b>{inr(paid)}</b></div><div><span className="muted small">Still due</span><b>{inr(due)}</b></div><div><span className="muted small">Spent</span><b>{inr(spent)}</b></div><div><span className="muted small">Profit so far</span><b className="profit">{inr(paid - spent)}</b></div></div><div className="progress" role="progressbar" aria-label="Paid so far" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: pct + '%' }} /></div><span className="muted small">{pct}% paid · {tdone} of {(tasks ?? []).length} tasks done</span></div>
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

      <h2>Quotes and invoices</h2>
      {!!docs?.length && <ul className="feed">{docs.map((x) => <li key={x.id}><span className={`pill d-${x.status}`}>{DOC_STATUS[x.status]}</span><span className="grow"><a href={`/billing/${x.id}`}>{x.number}</a><small>{DOC_KIND[x.kind]}</small></span></li>)}</ul>}
      <div className="row">
        <form action={createDocument}><input type="hidden" name="kind" value="quote" /><input type="hidden" name="project_id" value={p.id} /><button className="btn">New quote</button></form>
        <form action={createDocument}><input type="hidden" name="kind" value="invoice" /><input type="hidden" name="project_id" value={p.id} /><button className="btn">New invoice</button></form>
      </div>

      <h2>Expenses</h2>
      {!!exps?.length && (
        <table className="list">
          <thead><tr><th>Date</th><th>What</th><th>Type</th><th>Amount</th><th><span className="sr">Remove</span></th></tr></thead>
          <tbody>{exps.map((x) => <tr key={x.id}><td>{day(x.spent_on)}</td><td>{x.title}</td><td>{EXPENSE_CATEGORY[x.category]}</td><td>{inr(x.amount)}</td>
            <td><form action={deleteExpense}><input type="hidden" name="id" value={x.id} /><input type="hidden" name="project_id" value={p.id} /><button className="link danger" aria-label={'Delete ' + x.title}>Delete</button></form></td></tr>)}</tbody>
        </table>)}
      <form action={addExpense} className="grid4">
        <input type="hidden" name="project_id" value={p.id} /><input type="hidden" name="back" value={'/projects/' + p.id} />
        <label>What did you spend on?<input name="title" required maxLength={160} placeholder="e.g. Domain, hosting, stock images" /></label>
        <label>Amount (₹)<input name="amount" inputMode="decimal" required /></label>
        <label>Type<select name="category" defaultValue="other">{Object.entries(EXPENSE_CATEGORY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <button className="btn">Add expense</button>
      </form>

      <h2>Message the client <a className="small" href="/templates">Edit wording</a></h2>
      {!client?.phone || !waLink(client.phone) ? <p className="muted">{client ? 'Add a phone number to this client to send messages on WhatsApp.' : 'Link this project to a client to send messages.'}</p> : !tpls?.length ? <p className="muted">No templates yet.</p> : (
        <ul className="tpls">{tpls.map((x) => { const text = fill(x.body, vars); return (
          <li key={x.id}><div><b>{x.title}</b><p className="muted small">{text}</p></div><a className="btn gold" href={waLink(client.phone, text)!} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a></li>); })}</ul>)}

      <form action={deleteProject} className="spaced"><input type="hidden" name="id" value={p.id} /><button className="link danger">Delete this project and its tasks and payments</button></form>
    </main>
  );
}
