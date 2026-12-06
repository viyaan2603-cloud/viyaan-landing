import { deleteFaq, deleteReview, saveFaq, savePrice, saveReview, setReviewPublished } from '@/app/actions';
import { requireAdmin } from '@/lib/auth';
import { SERVICES } from '@/lib/format';

export const metadata = { title: 'Content' };

export default async function Content() {
  const { supabase } = await requireAdmin();
  const [{ data: prices }, { data: faqs }, { data: reviews }] = await Promise.all([
    supabase.from('site_prices').select('*'),
    supabase.from('faqs').select('*').order('position'),
    supabase.from('reviews').select('*').order('created_at', { ascending: false }),
  ]);
  const price = new Map((prices ?? []).map((p) => [p.service_key, p]));
  return (
    <main>
      <header className="pagehead"><span className="eyebrow">Viyaan</span><h1>Content</h1><p className="muted">The prices, questions and reviews on your website. Changes here go live on the website within about a minute.</p></header>

      <h2>Starting prices</h2>
      <p className="muted small">The website always says the price differs based on the customer’s requirements. Leave the amount empty for “quoted after the free preview”.</p>
      {Object.entries(SERVICES).map(([k, label]) => {
        const p = price.get(k);
        return (
          <form key={k} action={savePrice} className="row spaced">
            <input type="hidden" name="service_key" value={k} />
            <span className="svc">{label}</span>
            <label>From (₹)<input name="from_amount" inputMode="numeric" defaultValue={p?.from_amount ?? ''} /></label>
            <label className="grow">Line shown<input name="line" maxLength={300} defaultValue={p?.line ?? ''} /></label>
            <button className="btn">Save</button>
          </form>);
      })}

      <h2>Questions and answers</h2>
      <p className="muted small">In an answer, leave a blank line for a new paragraph and write a link as [words](/privacy). Write {"{price_web}"}, {"{price_book}"}, {"{price_soft}"}, {"{price_ai}"} or {"{price_ret}"} to show the current starting price from the list above, so it never goes out of date.</p>
      {(faqs ?? []).map((f) => (
        <details key={f.id} className="item">
          <summary>{f.question}{!f.published && <span className="pill"> hidden</span>}</summary>
          <form action={saveFaq} className="stack">
            <input type="hidden" name="id" value={f.id} />
            <label>Question<input name="question" required maxLength={200} defaultValue={f.question} /></label>
            <label>Answer<textarea name="answer" required rows={5} maxLength={3000} defaultValue={f.answer} /></label>
            <label>Order<input name="position" inputMode="numeric" defaultValue={f.position} /></label>
            <label className="check"><input type="checkbox" name="published" defaultChecked={f.published} /> Show on the website</label>
            <button className="btn">Save</button>
          </form>
          <form action={deleteFaq}><input type="hidden" name="id" value={f.id} /><button className="link danger">Delete question</button></form>
        </details>))}
      <details className="item"><summary>Add a question</summary>
        <form action={saveFaq} className="stack">
          <label>Question<input name="question" required maxLength={200} /></label>
          <label>Answer<textarea name="answer" required rows={5} maxLength={3000} /></label>
          <label>Order<input name="position" inputMode="numeric" defaultValue={(faqs?.length ?? 0) + 1} /></label>
          <label className="check"><input type="checkbox" name="published" defaultChecked /> Show on the website</label>
          <button className="btn">Add</button>
        </form>
      </details>

      <h2>Reviews</h2>
      <p className="muted small">Reviews sent from the website arrive here, hidden, with the visitor's permission to publish. Publish good and bad ones as written; hide only abuse or someone else's personal details. Never write or buy one.</p>
      {!reviews?.length && <p className="empty">No reviews yet.</p>}
      {(reviews ?? []).map((r) => (
        <article key={r.id} className="item">
          <p><b>{r.name}</b>{r.business ? `, ${r.business}` : ''}{r.service ? ` · ${r.service}` : ''} · {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)} {r.published ? <span className="pill s-won">Published</span> : r.source === 'website' ? <span className="pill s-new">Waiting for your approval</span> : <span className="pill">Hidden</span>}</p>
          <p>{r.body}</p>
          <div className="row">
            <form action={setReviewPublished}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="published" value={r.published ? '0' : '1'} /><button className="link">{r.published ? 'Hide' : 'Publish'}</button></form>
            <form action={deleteReview}><input type="hidden" name="id" value={r.id} /><button className="link danger">Delete</button></form>
          </div>
        </article>))}
      <details className="item"><summary>Add a review</summary>
        <form action={saveReview} className="stack">
          <label>Name<input name="name" required maxLength={120} /></label>
          <label>Business and city<input name="business" maxLength={160} /></label>
          <label>Stars (1 to 5)<input name="rating" type="number" min={1} max={5} defaultValue={5} required /></label>
          <label>What they said<textarea name="body" required rows={4} maxLength={2000} /></label>
          <label className="check"><input type="checkbox" name="published" /> Publish on the website</label>
          <button className="btn">Add review</button>
        </form>
      </details>
    </main>
  );
}
