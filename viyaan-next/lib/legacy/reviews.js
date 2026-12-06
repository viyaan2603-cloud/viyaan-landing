// Client reviews shown on reviews.html.
// HOW TO ADD ONE: when a client sends a review through the form (WhatsApp or email) and has ticked "you may publish",
// copy it into the list below exactly as written (fix nothing but spelling the client asked you to fix).
// Publish good and bad reviews alike. Remove only abuse or someone else's personal details. Never write a review yourself.
//
// { name: 'Client name', business: 'Business, City', service: 'Booking system', rating: 5,
//   date: '2026-12-20', text: 'What they wrote.', reply: 'Optional reply from Viyaan.' },
export const reviews = [
];

const stars = (n) => '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
const fmt = (iso) => { const d = new Date(iso + 'T00:00:00'); return isNaN(d) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }); };

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text; // always text, never HTML
  return e;
}

export function showReviews() {
  const list = document.querySelector('[data-reviews]');
  if (!list) return;
  const valid = reviews.filter((r) => r && r.name && r.text && r.rating >= 1 && r.rating <= 5)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  if (!valid.length) return; // the empty message in the page stays
  list.replaceChildren();
  const summary = document.querySelector('[data-review-summary]');
  if (summary) {
    const avg = valid.reduce((s, r) => s + r.rating, 0) / valid.length;
    summary.textContent = `${avg.toFixed(1)} out of 5 from ${valid.length} ${valid.length === 1 ? 'review' : 'reviews'}`;
    summary.hidden = false;
  }
  for (const r of valid) {
    const art = el('article', 'review');
    const rate = el('p', 'review__stars', stars(Math.round(r.rating)));
    rate.setAttribute('aria-label', `${r.rating} out of 5 stars`);
    art.append(rate, el('blockquote', 'review__text', r.text));
    const who = el('p', 'review__who');
    who.append(el('b', null, r.name), document.createTextNode([r.business, r.service, fmt(r.date)].filter(Boolean).map((x) => ' · ' + x).join('')));
    art.append(who);
    if (r.reply) {
      const rep = el('div', 'review__reply');
      rep.append(el('b', 'vn', 'Viyaan'), el('p', null, r.reply));
      art.append(rep);
    }
    list.append(art);
  }
}
