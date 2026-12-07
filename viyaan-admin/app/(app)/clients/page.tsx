import { addClient, deleteClient, setFollowUp } from '@/app/actions';
import ClientTabs from '@/components/ClientTabs';
import { requireAdmin } from '@/lib/auth';
import { day, daysLeft, waLink } from '@/lib/format';

export const metadata = { title: 'Clients' };

export default async function Clients() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('clients').select('id,created_at,name,business,phone,email,follow_up_on').order('created_at', { ascending: false }).limit(300);
  return (
    <main>
      <header className="pagehead"><span className="eyebrow">Viyaan</span><h1>Clients</h1><p className="muted">People and businesses you work for.</p></header>
      <ClientTabs on="clients" />
      {!data?.length ? <div className="empty"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 20v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M10 10a3 3 0 100-6 3 3 0 000 6z" /></svg><b>No clients yet</b>Mark an enquiry as hired, or add one below.</div> : (
        <table className="list">
          <thead><tr><th>Name</th><th>Business</th><th>Phone</th><th>Email</th><th>Follow up</th><th>Since</th><th><span className="sr">Remove</span></th></tr></thead>
          <tbody>{data.map((c) => (
            <tr key={c.id} id={'c' + c.id}>
              <td><div className="who-cell"><span className="avatar" aria-hidden="true">{c.name.replace(/^DEMO /, '').trim().split(/\s+/).slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()}</span><div><a href={'/clients/' + c.id}><b>{c.name}</b></a><small>{c.business ?? ''}</small></div></div></td><td>{c.business ?? '—'}</td><td>{c.phone ? <><a href={'tel:' + c.phone}>{c.phone}</a>{waLink(c.phone) && <> · <a href={waLink(c.phone)!} target="_blank" rel="noopener noreferrer">WhatsApp</a></>}</> : '—'}</td><td>{c.email ? <a href={'mailto:' + c.email}>{c.email}</a> : '—'}</td><td><form action={setFollowUp} className="fu"><input type="hidden" name="table" value="clients" /><input type="hidden" name="id" value={c.id} /><input name="date" type="date" aria-label={'Contact ' + c.name + ' again on'} defaultValue={c.follow_up_on ?? ''} /><button className="chip go">Save</button></form>{c.follow_up_on && (daysLeft(c.follow_up_on) ?? 0) < 0 && <small className="late">overdue</small>}</td><td>{day(c.created_at)}</td>
              <td><form action={deleteClient}><input type="hidden" name="id" value={c.id} /><button className="link danger" aria-label={'Delete ' + c.name}>Delete</button></form></td>
            </tr>))}</tbody>
        </table>
      )}
      <h2>Add a client</h2>
      <form action={addClient} className="grid4">
        <label>Name<input name="name" required maxLength={120} /></label>
        <label>Business<input name="business" maxLength={160} /></label>
        <label>Phone<input name="phone" type="tel" maxLength={30} /></label>
        <label>Email<input name="email" type="email" maxLength={200} /></label>
        <button className="btn">Add client</button>
      </form>
    </main>
  );
}
