import { notFound } from 'next/navigation';
import Lockup from '@/components/Logo';
import PrintButton from '@/components/PrintButton';
import { requireAdmin } from '@/lib/auth';
import { day, inr } from '@/lib/format';
import { DOC_KIND, totals } from '@/lib/money';

export const metadata = { title: 'Print', robots: { index: false, follow: false } };

export default async function Print({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data: d } = await supabase.from('documents').select('*').eq('id', id).maybeSingle();
  if (!d) notFound();
  const [{ data: items }, { data: b }] = await Promise.all([
    supabase.from('doc_items').select('*').eq('document_id', id).order('position').order('id'),
    supabase.from('business_settings').select('*').eq('id', 1).maybeSingle(),
  ]);
  const t = totals(items ?? [], d.tax_percent);
  const quote = d.kind === 'quote';
  return (
    <div className="sheet-wrap">
      <div className="noprint sheet-bar"><a href={`/billing/${d.id}`}>← Back</a><PrintButton /></div>
      <article className="sheet">
        <header className="sheet-head">
          <div><Lockup /><div className="sheet-from">{b?.name && <b>{b.name}</b>}{b?.address && <span>{b.address}</span>}{b?.phone && <span>{b.phone}</span>}{b?.email && <span>{b.email}</span>}{b?.tax_id && <span>Tax number: {b.tax_id}</span>}</div></div>
          <div className="sheet-meta"><h1>{DOC_KIND[d.kind].toUpperCase()}</h1><span>{d.number}</span><span>Date: {day(d.issued_on)}</span>{d.due_on && <span>{quote ? 'Valid until' : 'Pay by'}: {day(d.due_on)}</span>}{d.status === 'paid' && <span className="stamp">PAID</span>}{d.status === 'void' && <span className="stamp">CANCELLED</span>}</div>
        </header>
        {d.bill_to && <section className="sheet-to"><span className="eyebrow">{quote ? 'Prepared for' : 'Bill to'}</span><p>{d.bill_to}</p></section>}
        <table className="sheet-table">
          <thead><tr><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
          <tbody>{(items ?? []).map((i) => <tr key={i.id}><td>{i.description}</td><td>{Number(i.qty)}</td><td>{inr(i.rate)}</td><td>{inr(Number(i.qty) * Number(i.rate))}</td></tr>)}</tbody>
        </table>
        <dl className="sheet-sum">
          <div><dt>Subtotal</dt><dd>{inr(t.subtotal)}</dd></div>
          {Number(d.tax_percent) > 0 && <div><dt>Tax ({Number(d.tax_percent)}%)</dt><dd>{inr(t.tax)}</dd></div>}
          <div className="grand"><dt>Total</dt><dd>{inr(t.total)}</dd></div>
        </dl>
        {d.notes && <section><span className="eyebrow">Note</span><p>{d.notes}</p></section>}
        {!quote && b?.pay_details && <section><span className="eyebrow">How to pay</span><p>{b.pay_details}</p></section>}
        {b?.terms && <section><span className="eyebrow">Terms</span><p>{b.terms}</p></section>}
        <footer className="sheet-foot">Thank you for choosing {b?.name || 'us'}.</footer>
      </article>
    </div>
  );
}
