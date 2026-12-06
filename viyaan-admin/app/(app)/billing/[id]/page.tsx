import { notFound } from 'next/navigation';
import { addItem, deleteDocument, deleteItem, quoteToInvoice, saveDocument, setDocStatus } from '@/app/actions';
import { requireAdmin } from '@/lib/auth';
import { inr } from '@/lib/format';
import { DOC_KIND, DOC_STATUS, INVOICE_STATUS, QUOTE_STATUS, totals } from '@/lib/money';

export const metadata = { title: 'Quote or invoice' };

export default async function Doc({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data: d } = await supabase.from('documents').select('*').eq('id', id).maybeSingle();
  if (!d) notFound();
  const [{ data: items }, { data: proj }, { data: biz }] = await Promise.all([
    supabase.from('doc_items').select('*').eq('document_id', id).order('position').order('id'),
    d.project_id ? supabase.from('projects').select('id,name').eq('id', d.project_id).maybeSingle() : Promise.resolve({ data: null }),
    supabase.from('business_settings').select('name,pay_details').eq('id', 1).maybeSingle(),
  ]);
  const t = totals(items ?? [], d.tax_percent);
  const statuses = d.kind === 'quote' ? QUOTE_STATUS : INVOICE_STATUS;
  const locked = d.status === 'paid';
  return (
    <main>
      <p><a href="/billing">← Quotes and invoices</a></p>
      <header className="pagehead"><span className="eyebrow">{DOC_KIND[d.kind]}</span><h1>{d.number}</h1><p className="muted">{proj ? <>For <a href={`/projects/${proj.id}`}>{proj.name}</a> · </> : ''}<span className={`pill d-${d.status}`}>{DOC_STATUS[d.status]}</span></p></header>
      {(!biz?.name || !biz?.pay_details) && <p className="notice">Your business name or payment details are empty, so they will be missing on the printed page. <a href="/billing/settings">Add them</a></p>}
      <div className="row" style={{ marginBottom: 16 }}>
        <a className="btn gold" href={`/print/${d.id}`} target="_blank" rel="noopener noreferrer">Open printable page</a>
        {d.kind === 'quote' && <form action={quoteToInvoice}><input type="hidden" name="id" value={d.id} /><button className="btn">Turn into an invoice</button></form>}
      </div>

      <h2>Lines</h2>
      {!!items?.length && (
        <table className="list">
          <thead><tr><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th><th><span className="sr">Remove</span></th></tr></thead>
          <tbody>{items.map((i) => (
            <tr key={i.id}><td>{i.description}</td><td>{Number(i.qty)}</td><td>{inr(i.rate)}</td><td>{inr(Number(i.qty) * Number(i.rate))}</td>
              <td>{!locked && <form action={deleteItem}><input type="hidden" name="id" value={i.id} /><input type="hidden" name="document_id" value={d.id} /><button className="link danger" aria-label={'Remove ' + i.description}>Remove</button></form>}</td></tr>))}</tbody>
        </table>)}
      {!locked && (
        <form action={addItem} className="row spaced">
          <input type="hidden" name="document_id" value={d.id} />
          <label className="grow">Description<input name="description" required maxLength={300} placeholder="e.g. Website design and build" /></label>
          <label>Qty<input name="qty" inputMode="decimal" defaultValue="1" size={4} /></label>
          <label>Rate (₹)<input name="rate" inputMode="decimal" required /></label>
          <button className="btn dark">Add line</button>
        </form>)}
      <div className="panel money"><div className="mrow"><div><span className="muted small">Subtotal</span><b>{inr(t.subtotal)}</b></div><div><span className="muted small">Tax ({Number(d.tax_percent)}%)</span><b>{inr(t.tax)}</b></div><div><span className="muted small">Total</span><b>{inr(t.total)}</b></div></div></div>

      <h2>Details</h2>
      <form action={saveDocument} className="stack">
        <input type="hidden" name="id" value={d.id} />
        <label>Bill to<textarea name="bill_to" rows={4} maxLength={500} defaultValue={d.bill_to} placeholder="Client name, business, phone, email" /></label>
        <div className="fields">
          <label>Date<input name="issued_on" type="date" defaultValue={d.issued_on} /></label>
          <label>{d.kind === 'quote' ? 'Valid until' : 'Pay by'}<input name="due_on" type="date" defaultValue={d.due_on ?? ''} /></label>
          <label>Tax (%)<input name="tax_percent" inputMode="decimal" defaultValue={Number(d.tax_percent)} /></label>
        </div>
        <label>Note on the page<textarea name="notes" rows={3} maxLength={1000} defaultValue={d.notes} placeholder="e.g. 50% advance to start, balance on delivery" /></label>
        <p className="muted small">Leave tax at 0 unless you charge it. Ask your accountant what applies to you; this software does not decide that.</p>
        <button className="btn dark">Save details</button>
      </form>

      <h2>Status</h2>
      <form action={setDocStatus} className="row">
        <input type="hidden" name="id" value={d.id} />
        <select name="status" aria-label="Status" defaultValue={d.status}>{statuses.map((k) => <option key={k} value={k}>{DOC_STATUS[k]}</option>)}</select>
        {d.kind === 'invoice' && d.project_id && !locked && <label className="check"><input type="checkbox" name="record" value="1" defaultChecked /> If marked paid, also record the payment on the project</label>}
        <button className="btn">Save status</button>
      </form>
      <form action={deleteDocument} className="spaced"><input type="hidden" name="id" value={d.id} /><button className="link danger">Delete this {DOC_KIND[d.kind].toLowerCase()}</button></form>
    </main>
  );
}
