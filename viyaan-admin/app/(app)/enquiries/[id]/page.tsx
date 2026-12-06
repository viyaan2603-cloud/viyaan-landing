import { notFound } from 'next/navigation';
import { convertToClient, deleteEnquiry, saveEnquiryNotes, setEnquiryStatus } from '@/app/actions';
import { requireAdmin } from '@/lib/auth';
import { day, ENQUIRY_STATUS } from '@/lib/format';

export const metadata = { title: 'Enquiry' };

export default async function Enquiry({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data: e } = await supabase.from('enquiries').select('*').eq('id', id).maybeSingle();
  if (!e) notFound();
  const wa = e.phone ? 'https://wa.me/' + e.phone.replace(/\D/g, '') : null;
  const flow = ['new', 'contacted', 'preview_sent', 'quoted', 'won'];
  const at = flow.indexOf(e.status);
  return (
    <main>
      <p><a href="/enquiries">← All enquiries</a></p>
      <header className="pagehead"><span className="eyebrow">Viyaan</span><h1>{e.name}</h1><p className="muted">Received {day(e.created_at)} · <span className={`pill s-${e.status}`}>{ENQUIRY_STATUS[e.status]}</span></p></header>
      <ol className="steps" aria-label="Where this enquiry is">{flow.map((k, i) => <li key={k} className={i === at ? 'on' : i < at ? 'past' : ''} aria-current={i === at ? 'step' : undefined}>{ENQUIRY_STATUS[k]}</li>)}{e.status === 'lost' && <li className="on">Lost</li>}</ol>
      <div className="row" style={{ marginBottom: 20 }}>
        {wa && <a className="btn gold" href={wa} target="_blank" rel="noopener noreferrer">Reply on WhatsApp</a>}
        {e.email && <a className="btn" href={'mailto:' + e.email}>Reply by email</a>}
      </div>
      <section className="two">
        <div>
          <h2>What they wrote</h2>
          <p className="quote">{e.message}</p>
          <dl className="facts">
            <dt>Needs</dt><dd>{e.need ?? '—'}</dd>
            <dt>Budget</dt><dd>{e.budget ?? '—'}</dd>
            <dt>Phone</dt><dd>{e.phone ? <>{e.phone} {wa && <a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>}</> : '—'}</dd>
            <dt>Email</dt><dd>{e.email ? <a href={'mailto:' + e.email}>{e.email}</a> : '—'}</dd>
            <dt>Consent given</dt><dd>{day(e.consent_at)}{e.marketing_ok ? ' · agreed to tips and offers' : ' · no marketing'}</dd>
          </dl>
        </div>
        <div>
          <h2>Where it stands</h2>
          <form action={setEnquiryStatus} className="row">
            <input type="hidden" name="id" value={e.id} />
            <select name="status" aria-label="Status" defaultValue={e.status}>{Object.entries(ENQUIRY_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <button className="btn">Save status</button>
          </form>
          <h2>Your notes</h2>
          <form action={saveEnquiryNotes} className="stack">
            <input type="hidden" name="id" value={e.id} />
            <textarea name="notes" aria-label="Notes" rows={7} maxLength={8000} defaultValue={e.notes} placeholder="Calls, what you promised, what they decided…" />
            <button className="btn">Save notes</button>
          </form>
          <div className="row spaced">
            <form action={convertToClient}><input type="hidden" name="id" value={e.id} /><button className="btn dark">They hired us: make a client</button></form>
            <form action={deleteEnquiry}><input type="hidden" name="id" value={e.id} /><button className="link danger">Delete this enquiry</button></form>
          </div>
          <p className="muted small">Deleting removes it for good. The privacy policy promises deletion within 3 months of last contact for enquiries that do not become a project.</p>
        </div>
      </section>
    </main>
  );
}
