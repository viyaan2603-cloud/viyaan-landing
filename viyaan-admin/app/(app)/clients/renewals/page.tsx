import { addRenewal, deleteRenewal, invoiceRenewal, renewRenewal } from '@/app/actions';
import ClientTabs from '@/components/ClientTabs';
import { requireAdmin } from '@/lib/auth';
import { day, daysLeft, inr } from '@/lib/format';
import { RENEWAL_KIND } from '@/lib/money';

export const metadata = { title: 'Renewals' };

export default async function Renewals() {
  const { supabase } = await requireAdmin();
  const [{ data: rows }, { data: clients }] = await Promise.all([
    supabase.from('renewals').select('*').order('renews_on').limit(300),
    supabase.from('clients').select('id,name').order('name'),
  ]);
  const cname = new Map((clients ?? []).map((c) => [c.id, c.name]));
  const soon = (rows ?? []).filter((r) => (daysLeft(r.renews_on) ?? 999) <= 30).length;
  const yearly = (rows ?? []).reduce((a, r) => a + Number(r.amount ?? 0), 0);
  return (
    <main>
      <header className="pagehead"><span className="eyebrow">Clients</span><h1>Renewals</h1><p className="muted">Domains, hosting and care plans that come round every year. You get a phone reminder 30 days and 7 days before.</p></header>
      <ClientTabs on="renewals" />
      <section className="figs" aria-label="Summary">
        <div className="fig dark"><h2>Due in 30 days</h2><p className="big">{soon}</p><span>including overdue</span></div>
        <div className="fig"><h2>Being tracked</h2><p className="big">{rows?.length ?? 0}</p></div>
        <div className="fig green"><h2>Worth per year</h2><p className="big">{inr(yearly)}</p><span>amounts you entered</span></div>
      </section>
      {!rows?.length ? <div className="empty"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0114-5.3L20 8M20 4v4h-4M20 12a8 8 0 01-14 5.3L4 16M4 20v-4h4" /></svg><b>No renewals yet</b>Add a client&apos;s domain or hosting below. Repeat income is easy to forget.</div> : (
        <table className="list">
          <thead><tr><th>What</th><th>Client</th><th>Renews</th><th>Amount</th><th><span className="sr">Actions</span></th></tr></thead>
          <tbody>{rows.map((r) => { const l = daysLeft(r.renews_on) ?? 0; return (
            <tr key={r.id}>
              <td><b>{r.title}</b><small className="muted"> {RENEWAL_KIND[r.kind]}</small></td>
              <td>{r.client_id ? <a href={`/clients/${r.client_id}`}>{cname.get(r.client_id) ?? 'Client'}</a> : '—'}</td>
              <td>{day(r.renews_on)} <small className={l < 0 ? 'late' : l <= 7 ? 'late' : 'muted'}>{l < 0 ? `${-l} day${l === -1 ? '' : 's'} overdue` : l === 0 ? 'today' : `in ${l} day${l === 1 ? '' : 's'}`}</small></td>
              <td>{r.amount ? inr(r.amount) : '—'}</td>
              <td className="tactions">
                {r.kind === 'maintenance' && Number(r.amount) > 0 && <form action={invoiceRenewal}><input type="hidden" name="id" value={r.id} /><button className="chip gold" aria-label={`Make an invoice for ${r.title}`}>Make invoice</button></form>}
                <form action={renewRenewal}><input type="hidden" name="id" value={r.id} /><button className="chip go" aria-label={`Mark ${r.title} renewed for another year`}>Renewed +1 year</button></form>
                <form action={deleteRenewal}><input type="hidden" name="id" value={r.id} /><button className="chip del" aria-label={'Delete ' + r.title}>Delete</button></form>
              </td>
            </tr>); })}</tbody>
        </table>)}
      <h2>Add a renewal</h2>
      <form action={addRenewal} className="grid4">
        <label>What<input name="title" required maxLength={160} placeholder="e.g. bakery.in domain" /></label>
        <label>Type<select name="kind" defaultValue="domain">{Object.entries(RENEWAL_KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>Client<select name="client_id" defaultValue=""><option value="">No client</option>{(clients ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label>Renews on<input name="renews_on" type="date" required /></label>
        <label>Amount per year (₹)<input name="amount" inputMode="decimal" placeholder="optional" /></label>
        <button className="btn dark">Add renewal</button>
      </form>
    </main>
  );
}
