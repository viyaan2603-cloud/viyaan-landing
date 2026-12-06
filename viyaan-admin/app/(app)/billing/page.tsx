import { createDocument } from '@/app/actions';
import MoneyTabs from '@/components/MoneyTabs';
import { requireAdmin } from '@/lib/auth';
import { day, inr } from '@/lib/format';
import { DOC_KIND, DOC_STATUS, totals } from '@/lib/money';

export const metadata = { title: 'Money' };

export default async function Billing({ searchParams }: { searchParams: Promise<{ k?: string; e?: string }> }) {
  const { supabase } = await requireAdmin();
  const { k, e } = await searchParams;
  const kind = k === 'quote' || k === 'invoice' ? k : '';
  const [{ data: docs }, { data: items }, { data: projects }, { data: biz }] = await Promise.all([
    supabase.from('documents').select('id,kind,number,status,issued_on,due_on,tax_percent,bill_to,project_id').order('created_at', { ascending: false }).limit(300),
    supabase.from('doc_items').select('document_id,qty,rate').limit(5000),
    supabase.from('projects').select('id,name').order('created_at', { ascending: false }),
    supabase.from('business_settings').select('name').eq('id', 1).maybeSingle(),
  ]);
  const pname = new Map((projects ?? []).map((p) => [p.id, p.name]));
  const total = (id: string, tax: number) => totals((items ?? []).filter((i) => i.document_id === id), tax).total;
  const all = docs ?? [];
  const list = all.filter((d) => !kind || d.kind === kind);
  const unpaid = all.filter((d) => d.kind === 'invoice' && d.status === 'sent').reduce((a, d) => a + total(d.id, d.tax_percent), 0);
  const month = new Date().toISOString().slice(0, 7);
  const paidMonth = all.filter((d) => d.kind === 'invoice' && d.status === 'paid' && d.issued_on.startsWith(month)).reduce((a, d) => a + total(d.id, d.tax_percent), 0);
  const openQuotes = all.filter((d) => d.kind === 'quote' && d.status === 'sent').length;
  const today = new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
  return (
    <main>
      <header className="pagehead"><span className="eyebrow">Money</span><h1>Quotes and invoices</h1><p className="muted">What you have charged, and what is still owed. This only records money; none moves through this software.</p></header>
      <MoneyTabs on="docs" />
      {e && <p role="alert" className="danger">Could not create that document. Try again.</p>}
      {!biz?.name && <p className="notice">Add your business name and payment details first, so they appear on the document. <a href="/billing/settings">Business details</a></p>}
      <section className="figs" aria-label="Summary">
        <div className="fig dark"><h2>Waiting to be paid</h2><p className="big">{inr(unpaid)}</p><span>on invoices you have sent</span></div>
        <div className="fig green"><h2>Paid this month</h2><p className="big">{inr(paidMonth)}</p><span>invoices marked paid</span></div>
        <div className="fig"><h2>Quotes sent</h2><p className="big">{openQuotes}</p><span>waiting for an answer</span></div>
      </section>
      <div className="tabs" aria-label="Show">{[['', 'All'], ['invoice', 'Invoices'], ['quote', 'Quotes']].map(([v, l]) => <a key={v} href={v ? `/billing?k=${v}` : '/billing'} aria-current={kind === v ? 'page' : undefined}>{l}</a>)}</div>
      {!list.length ? <div className="empty"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h8l4 4v14H7zM14 3v5h5M10 13h6M10 17h6" /></svg><b>Nothing here yet</b>Create a quote or invoice below.</div> : (
        <table className="list">
          <thead><tr><th>Number</th><th>For</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>{list.map((d) => (
            <tr key={d.id}>
              <td><a href={`/billing/${d.id}`}><b>{d.number}</b></a><small className="muted"> {DOC_KIND[d.kind]}</small></td>
              <td>{d.project_id ? pname.get(d.project_id) ?? '—' : d.bill_to.split('\n')[0] || '—'}</td>
              <td>{day(d.issued_on)}{d.kind === 'invoice' && d.status === 'sent' && d.due_on && d.due_on < today ? <small className="late"> overdue</small> : ''}</td>
              <td>{inr(total(d.id, d.tax_percent))}</td>
              <td><span className={`pill d-${d.status}`}>{DOC_STATUS[d.status]}</span></td>
            </tr>))}</tbody>
        </table>)}
      <h2>Create one</h2>
      <form action={createDocument} className="grid4">
        <label>Type<select name="kind" defaultValue="invoice"><option value="invoice">Invoice</option><option value="quote">Quote</option></select></label>
        <label>For project<select name="project_id" defaultValue=""><option value="">No project</option>{(projects ?? []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <button className="btn dark">Create</button>
      </form>
    </main>
  );
}
