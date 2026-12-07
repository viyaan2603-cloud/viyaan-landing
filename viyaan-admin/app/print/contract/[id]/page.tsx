import { notFound } from 'next/navigation';
import Lockup from '@/components/Logo';
import PrintButton from '@/components/PrintButton';
import { requireAdmin } from '@/lib/auth';
import { day, inr } from '@/lib/format';

export const metadata = { title: 'Project agreement', robots: { index: false, follow: false } };
const blank = '____________________';

// A project agreement built from the project, the client and your business details. It repeats the rules published in your
// Terms (no commission, maintenance, client-paid services, notice, refunds, ownership after payment and signing).
// It is a starting template, not legal advice: have a lawyer check it once before the first client signs.
export default async function Contract({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ pct?: string }> }) {
  const { id } = await params;
  const { pct } = await searchParams;
  const { supabase } = await requireAdmin();
  const { data: p } = await supabase.from('projects').select('*').eq('id', id).maybeSingle();
  if (!p) notFound();
  const [{ data: c }, { data: b }] = await Promise.all([
    p.client_id ? supabase.from('clients').select('name,business,phone,email').eq('id', p.client_id).maybeSingle() : Promise.resolve({ data: null }),
    supabase.from('business_settings').select('*').eq('id', 1).maybeSingle(),
  ]);
  const rate = [10, 15, 20, 25, 30].includes(Number(pct)) ? Number(pct) : 25;
  const price = Number(p.quote_amount);
  const yearly = Math.round((price * rate) / 100);
  const studio = b?.name || 'Viyaan Software & AI Studio';
  const client = c ? [c.name, c.business].filter(Boolean).join(', ') : blank;
  return (
    <div className="sheet-wrap">
      <div className="noprint sheet-bar"><a href={`/projects/${p.id}`}>← Back</a><span className="muted small">Maintenance after year one: {rate}% a year. Change with <code>?pct=20</code> in the address (10, 15, 20, 25 or 30).</span><PrintButton /></div>
      <article className="sheet">
        <header className="sheet-head">
          <div><Lockup /><div className="sheet-from">{b?.name && <b>{b.name}</b>}{b?.address && <span>{b.address}</span>}{b?.phone && <span>{b.phone}</span>}{b?.email && <span>{b.email}</span>}</div></div>
          <div className="sheet-meta"><h1>PROJECT AGREEMENT</h1><span>{p.name}</span><span>Date: {blank}</span></div>
        </header>

        <section><span className="eyebrow">1. The parties</span>
          <p><b>The studio:</b> {studio}{b?.address ? `, ${b.address}` : ''}.<br /><b>The client:</b> {client}{c?.phone ? `, phone ${c.phone}` : ''}{c?.email ? `, email ${c.email}` : ''}.</p></section>

        <section><span className="eyebrow">2. What we will build</span>
          <p><b>{p.name}.</b> {p.description || 'Described in the written quote and the preview the client has seen.'}</p>
          <p>Planned delivery date: {p.due_date ? day(p.due_date) : blank}. Anything outside this description is quoted separately before work on it begins.</p></section>

        <section><span className="eyebrow">3. Build price</span>
          <p>The build price is <b>{inr(price)}</b>, paid once. Payment schedule: {blank}% before work starts and the balance on delivery, or as written here: {blank}.</p>
          <p>We take no commission and no share of the client’s bookings, sales or payments.</p></section>

        <section><span className="eyebrow">4. Maintenance</span>
          <p>The first year after launch is free. From the second year, maintenance is <b>{rate}% of the build price for each year, which is {inr(yearly)} a year</b>, paid yearly in advance. It covers fixing faults, keeping the system running and the changes listed here: {blank}.</p></section>

        <section><span className="eyebrow">5. Accounts and services the client pays for</span>
          <p>The domain, hosting, database, WhatsApp Business account, messaging, payment gateway and any AI services are opened in the client’s name and paid by the client directly to each provider at the provider’s own rates. We set them up and operate them while this agreement is in force. Provider prices and taxes can change and are outside our control.</p></section>

        <section><span className="eyebrow">6. Ownership</span>
          <p>The code, design and data pass to the client once the agreed payments are made and this agreement is signed by both sides. Until then the work remains ours. The client’s accounts are in the client’s name from the start. Open-source and third-party parts stay under their own licences.</p></section>

        <section><span className="eyebrow">7. Ending this agreement and refunds</span>
          <p>Either side may end this agreement with 30 days’ notice in writing (WhatsApp or email is enough). Support and maintenance stop when the notice period ends. If the client has paid for a maintenance year and leaves part-way through, we refund the full unused months remaining after the notice period ends. The free first year has nothing to refund. The build price is not refunded once the work has been delivered.</p></section>

        <section><span className="eyebrow">8. Changes made by others</span>
          <p>If the client or anyone else changes the system without us, we are not responsible for what that change breaks, and fixing it is quoted separately.</p></section>

        <section><span className="eyebrow">9. Personal data</span>
          <p>We handle the client’s and the client’s customers’ data only to build and run the system, keep it in the client’s own accounts, and delete or hand it over when this agreement ends, as the client asks.</p></section>

        <div className="sheet-sign">
          <div><p>For {studio}</p><p className="line">{blank}</p><p className="muted small">Name, signature, date</p></div>
          <div><p>For the client</p><p className="line">{blank}</p><p className="muted small">Name, signature, date</p></div>
        </div>
        <footer className="sheet-foot">This is a template that follows the terms published on our website. Please have a lawyer check it before it is used.</footer>
      </article>
    </div>
  );
}
