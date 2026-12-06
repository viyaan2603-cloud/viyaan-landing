import Logo from '@/components/Logo';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: "The small business website checklist — Viyaan" },
  description: "Ten things that decide whether a visitor from Google becomes a call, a booking or an order.",
  alternates: { canonical: "/blog/small-business-website-checklist" },
};

export default function Page() {
  return (
<main id="main" className="page">
  <header className="page__head">
    <p className="eyebrow"><i></i><a href="/blog">Blog</a> · Websites</p>
    <h1 className="disp">The small business website checklist: <em>what to have before you go live.</em></h1>
    <p className="page__meta">By <span className="vn">Viyaan</span> · 6 December 2026 · 5 min read</p>
  </header>
  <article className="prose">
    <p>A small business website has one job: turn someone who found you on Google into a call, a booking or an order. Use these ten checks before you launch, or to review the site you already have.</p>

    <h2>1. It works well on a phone</h2>
    <p>Most of your visitors will arrive on a phone. Open your site on an ordinary phone over mobile data. Is the text easy to read, and are the buttons easy to tap?</p>

    <h2>2. It loads quickly</h2>
    <p>Large photos are the usual cause of slow pages. Make them smaller and use modern image formats, and the page appears much sooner, especially on slow connections.</p>

    <h2>3. The first screen says what you do and where</h2>
    <p>“Turf for 5-a-side and 7-a-side in Anna Nagar, open 6 AM to midnight” beats “Welcome to our website”. A visitor should know in a few seconds whether they’re in the right place.</p>

    <h2>4. Contacting you takes one tap</h2>
    <p>Put a call or WhatsApp button where people can always see it. Don’t make them copy your phone number.</p>

    <h2>5. Prices or a clear way to ask for them</h2>
    <p>If you can show prices, show them. If prices depend on the job, say what they depend on and how quickly you’ll send a quote.</p>

    <h2>6. Real photos</h2>
    <p>Photos of your own place, team and work build trust faster than stock photos. Good phone photos taken in daylight are enough.</p>

    <h2>7. A complete Google Business Profile</h2>
    <p>Your Google listing is often seen before your website. Check that your timings, phone number, address and website link are correct, and keep them up to date.</p>

    <h2>8. Genuine reviews</h2>
    <p>Ask happy customers for a review straight after a good experience. Never buy or write reviews yourself. People notice, and Google’s rules forbid it.</p>

    <h2>9. The legal basics</h2>
    <p>If your site collects names, numbers or emails, it needs a privacy policy that matches what you actually do with them. If you add analytics or advertising tools, ask visitors’ permission before they run.</p>

    <h2>10. Someone owns it after launch</h2>
    <p>Decide who updates timings, prices and offers. Make sure you own your domain name and can get into your website’s accounts yourself.</p>

    <h2>What you can skip</h2>
    <p>Animated intros, auto-playing videos, pop-ups as soon as the page opens, and pages you’ll never update, like an empty blog or a news section. They slow the site down and get in the way of the one thing visitors came to do.</p>

    <div className="callout">
      <p><b>Want us to check your website against this list?</b> Send us the link and we’ll reply with what to fix first.</p>
      <a className="btn btn--sm" href="/contact?need=A%20website%20or%20digital%20marketing"><span>Need a better website?</span><i aria-hidden="true">→</i></a>
    </div>
  </article>
</main>
  );
}
