import Logo from '@/components/Logo';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: "Blog — Viyaan" },
  description: "Plain-language guides for business owners: websites, booking systems, automation and bringing customers back.",
  alternates: { canonical: "/blog" },
};

export default function Page() {
  return (
<main id="main" className="page page--wide">
  <header className="page__head">
    <p className="eyebrow"><i></i>Blog</p>
    <h1 className="disp">Plain guides for <em>busy owners.</em></h1>
    <p className="page__lead">Short, practical reads on getting more from your website, bookings and customer follow-ups. No jargon.</p>
  </header>
  <div className="posts">
    <article className="post-card reveal">
      <p className="post-card__meta">Booking systems · 4 min read</p>
      <h2><a href="/blog/booking-system-turf-clinic">Still taking bookings on WhatsApp? What a booking system fixes for turfs and clinics</a></h2>
      <p>Double bookings, no-shows and late-night “is 7 PM free?” messages: where they come from, and what changes when customers book a slot themselves.</p>
      <a className="more" href="/blog/booking-system-turf-clinic">Read the guide <i aria-hidden="true">→</i></a>
    </article>
    <article className="post-card reveal">
      <p className="post-card__meta">Websites · 5 min read</p>
      <h2><a href="/blog/small-business-website-checklist">The small business website checklist: what to have before you go live</a></h2>
      <p>Ten things that decide whether a visitor from Google becomes a call, a booking or an order, and which ones you can skip.</p>
      <a className="more" href="/blog/small-business-website-checklist">Read the checklist <i aria-hidden="true">→</i></a>
    </article>
  </div>
</main>
  );
}
