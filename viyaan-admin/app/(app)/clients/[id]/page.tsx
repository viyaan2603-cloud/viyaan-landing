import { notFound } from 'next/navigation';
import { setFollowUp, updateClient } from '@/app/actions';
import Timeline from '@/components/Timeline';
import { requireAdmin } from '@/lib/auth';
import { day, daysLeft, inr, PROJECT_STATUS, waLink } from '@/lib/format';

export const metadata = { title: 'Client' };

export default async function Client({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data: c } = await supabase.from('clients').select('*').eq('id', id).maybeSingle();
  if (!c) notFound();
  const [{ data: projects }, { data: renewals }, { data: acts }, { data: enq }] = await Promise.all([
    supabase.from('projects').select('id,name,status,quote_amount,due_date').eq('client_id', id).order('created_at', { ascending: false }),
    supabase.from('renewals').select('id,kind,title,renews_on,amount').eq('client_id', id).order('renews_on'),
    supabase.from('activities').select('id,created_at,kind,body').eq('entity', 'client').eq('entity_id', id).order('created_at', { ascending: false }).limit(100),
    c.enquiry_id ? supabase.from('enquiries').select('id,created_at,need').eq('id', c.enquiry_id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const ids = (projects ?? []).map((p) => p.id);
  const { data: pays } = ids.length ? await supabase.from('payments').select('project_id,amount').in('project_id', ids) : { data: [] as { project_id: string; amount: number }[] };
  const paid = (pid: string) => (pays ?? []).filter((x) => x.project_id === pid).reduce((a, x) => a + Number(x.amount), 0);
  const quoted = (projects ?? []).reduce((a, p) => a + Number(p.quote_amount), 0);
  const received = (pays ?? []).reduce((a, x) => a + Number(x.amount), 0);
  const wa = waLink(c.phone);
  const fl = daysLeft(c.follow_up_on);
  return (
    <main>
      <p><a href="/clients">← All clients</a></p>
      <header className="pagehead"><span className="eyebrow">Client</span><h1>{c.name}</h1><p className="muted">{c.business ?? 'No business name yet'} · since {day(c.created_at)}{enq && <> · from <a href={'/enquiries/' + enq.id}>their enquiry</a></>}</p></header>
      <div className="row" style={{ marginBottom: 20 }}>
        {wa && <a className="btn gold" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
        {c.phone && <a className="btn" href={'tel:' + c.phone}>Call</a>}
        {c.email && <a className="btn" href={'mailto:' + c.email}>Email</a>}
      </div>
      <section className="figs" aria-label="Money with this client">
        <div className="fig"><h2>Projects</h2><p className="big">{projects?.length ?? 0}</p></div>
        <div className="fig"><h2>Agreed</h2><p className="big">{inr(quoted)}</p></div>
        <div className="fig green"><h2>Received</h2><p className="big">{inr(received)}</p></div>
        <div className="fig dark"><h2>Still to receive</h2><p className="big">{inr(Math.max(0, quoted - received))}</p></div>
      </section>
      <section className="two">
        <div>
          <h2>Details</h2>
          <form action={updateClient} className="stack">
            <input type="hidden" name="id" value={c.id} />
            <label>Name<input name="name" required maxLength={120} defaultValue={c.name} /></label>
            <label>Business<input name="business" maxLength={160} defaultValue={c.business ?? ''} /></label>
            <label>Phone<input name="phone" type="tel" maxLength={30} defaultValue={c.phone ?? ''} /></label>
            <label>Email<input name="email" type="email" maxLength={200} defaultValue={c.email ?? ''} /></label>
            <label>Notes<textarea name="notes" rows={5} maxLength={8000} defaultValue={c.notes} /></label>
            <button className="btn">Save details</button>
          </form>
        </div>
        <div>
          <h2>Follow up</h2>
          <form action={setFollowUp} className="row">
            <input type="hidden" name="table" value="clients" /><input type="hidden" name="id" value={c.id} />
            <input name="date" type="date" aria-label="Contact again on" defaultValue={c.follow_up_on ?? ''} />
            <button className="btn">Save date</button>
            <button className="chip" name="days" value="7">In a week</button>
            <button className="chip" name="days" value="30">In a month</button>
            {c.follow_up_on && <button className="chip del" name="clear" value="1">Clear</button>}
          </form>
          <p className="muted small">{c.follow_up_on ? (fl !== null && fl < 0 ? <span className="late">Follow-up was due {day(c.follow_up_on)}</span> : 'Contact again ' + (fl === 0 ? 'today' : 'on ' + day(c.follow_up_on))) : 'No date set.'}</p>
          <h2>Renewals</h2>
          {!renewals?.length ? <p className="muted small">No domains, hosting or maintenance dates for this client. Add them under <a href="/clients/renewals">Renewals</a>.</p> : (
            <table className="list"><tbody>{renewals.map((r) => <tr key={r.id}><td>{r.title}</td><td>{day(r.renews_on)}</td><td>{r.amount ? inr(r.amount) : '—'}</td></tr>)}</tbody></table>)}
        </div>
      </section>
      <h2>Projects</h2>
      {!projects?.length ? <p className="muted">No projects yet for this client. <a href="/projects">Add one</a> and choose this client.</p> : (
        <table className="list"><thead><tr><th>Project</th><th>Status</th><th>Agreed</th><th>Received</th><th>Due</th></tr></thead>
          <tbody>{projects.map((p) => <tr key={p.id}><td><a href={'/projects/' + p.id}>{p.name}</a></td><td><span className={`pill p-${p.status}`}>{PROJECT_STATUS[p.status]}</span></td><td>{inr(p.quote_amount)}</td><td>{inr(paid(p.id))}</td><td>{day(p.due_date)}</td></tr>)}</tbody></table>)}
      <Timeline entity="client" id={c.id} rows={acts ?? []} />
    </main>
  );
}
