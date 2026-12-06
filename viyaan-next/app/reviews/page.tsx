import Logo from '@/components/Logo';
import type { Metadata } from 'next';
import { getReviews } from '@/lib/content';

export const metadata: Metadata = {
  title: { absolute: "Client reviews — Viyaan" },
  description: "Read what clients say about working with Viyaan, and leave your own review.",
  alternates: { canonical: "/reviews" },
};

const stars = (n: number) => '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
const when = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

export default async function Page() {
  const reviews = await getReviews();
  const avg = reviews?.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  return (
<main id="main" className="page page--wide">
  <header className="page__head">
    <p className="eyebrow"><i></i>Client reviews</p>
    <h1 className="disp">In our clients’ <em>own words.</em></h1>
    <p className="page__lead">Every review here was sent to us by a client and is published as they wrote it, good or bad. We only remove abuse or someone else’s personal details.</p>
    {!!reviews?.length && <p className="review-summary">{avg.toFixed(1)} out of 5 from {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</p>}
  </header>

  <div className="reviews-layout">
    <section aria-labelledby="h-list">
      <h2 id="h-list" className="sr">Published reviews</h2>
      <div className="reviews">
        {reviews?.length ? reviews.map((r) => (
          <article key={r.id} className="review">
            <p className="review__stars" aria-label={`${r.rating} out of 5 stars`}>{stars(r.rating)}</p>
            <blockquote className="review__text">{r.body}</blockquote>
            <p className="review__who"><b>{r.name}</b>{[r.business, r.service, when(r.created_at)].filter(Boolean).map((x) => ' · ' + x).join('')}</p>
          </article>
        )) : (
          <div className="empty">
            <p className="empty__title">{reviews ? 'No reviews yet.' : 'Reviews could not be loaded just now.'}</p>
            <p>{reviews ? 'We’re a new studio and we won’t fill this page with made-up praise. Reviews from our first clients will appear here. Worked with us? You can be the first.' : 'Please try again in a few minutes.'}</p>
          </div>)}
      </div>
    </section>

    <section className="review-form" aria-labelledby="h-write">
      <h2 id="h-write" className="h-small">Write a review</h2>
      <p className="muted">Tell others what it was like to work with us. We read every review and add it to this page once we have checked it, usually within a few days.</p>
      <form noValidate data-form="review">
        <label>Your name<input name="name" autoComplete="name" maxLength={80} required /></label>
        <label><span>Business and city <span className="opt">(optional)</span></span><input name="business" autoComplete="organization" maxLength={80} placeholder="For example: Green Arena Turf, Chennai" /></label>
        <label>What did we make for you?
          <select name="service">
            <option>Website</option>
            <option>Booking or appointment system</option>
            <option>Business software</option>
            <option>AI or automation</option>
            <option>Retention system</option>
            <option>New product or app</option>
            <option>Something else</option>
          </select>
        </label>
        <fieldset className="stars">
          <legend>Your rating</legend>
          <div className="stars__row">
            <input type="radio" name="rating" value="1" id="r1" /><label htmlFor="r1" title="1 star"><span className="sr">1 star</span></label>
            <input type="radio" name="rating" value="2" id="r2" /><label htmlFor="r2" title="2 stars"><span className="sr">2 stars</span></label>
            <input type="radio" name="rating" value="3" id="r3" /><label htmlFor="r3" title="3 stars"><span className="sr">3 stars</span></label>
            <input type="radio" name="rating" value="4" id="r4" /><label htmlFor="r4" title="4 stars"><span className="sr">4 stars</span></label>
            <input type="radio" name="rating" value="5" id="r5" /><label htmlFor="r5" title="5 stars"><span className="sr">5 stars</span></label>
          </div>
        </fieldset>
        <label>Your review<textarea name="review" maxLength={800} required placeholder="What did we build, and what changed for your business?"></textarea></label>
        <label className="check"><input type="checkbox" name="publish" required /> <span>Viyaan may publish my name, business, rating and review on this website. I’ve read the <a href="/privacy">privacy policy</a>, and I can ask for it to be removed at any time.</span></label>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} />
        <div className="send">
          <button className="btn" type="submit" value="send"><span>Send my review</span><i aria-hidden="true">→</i></button>
        </div>
        <p className="note" role="status" data-note=""></p>
      </form>
    </section>
  </div>
</main>
  );
}
