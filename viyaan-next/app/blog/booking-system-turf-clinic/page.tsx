import Logo from '@/components/Logo';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: "What a booking system fixes for turfs and clinics — Viyaan" },
  description: "Double bookings, no-shows and endless WhatsApp messages: what changes when customers book and pay for a slot themselves.",
  alternates: { canonical: "/blog/booking-system-turf-clinic" },
};

export default function Page() {
  return (
<main id="main" className="page">
  <header className="page__head">
    <p className="eyebrow"><i></i><a href="/blog">Blog</a> · Booking systems</p>
    <h1 className="disp">Still taking bookings on WhatsApp? <em>What a booking system fixes.</em></h1>
    <p className="page__meta">By <span className="vn">Viyaan</span> · 6 December 2026 · 4 min read</p>
  </header>
  <article className="prose">
    <p>Most turfs, clinics and salons start the same way: one phone, one WhatsApp number and a notebook or a spreadsheet. It works until it gets busy. Then the same problems show up everywhere.</p>

    <h2>The problems with booking by message</h2>
    <ul>
      <li><b>Double bookings.</b> Two people ask for 7 PM within minutes of each other, and both get a “yes”.</li>
      <li><b>No-shows.</b> Nobody reminds the customer, and an empty slot earns nothing.</li>
      <li><b>Questions at midnight.</b> “Is Saturday 6 AM free?” arrives while you’re asleep, and by morning the customer has booked somewhere else.</li>
      <li><b>Payment chasing.</b> Advances are promised but not paid, and it’s hard to see who still owes what.</li>
      <li><b>No history.</b> Regulars, busy hours and the hours that are always empty all stay hidden in chat threads.</li>
    </ul>

    <h2>What a booking system does instead</h2>
    <p>Customers open a link, often from your Google listing or WhatsApp, see only the free slots, pick one and pay an advance. The slot is held for them straight away, so it can’t be booked twice.</p>
    <ul>
      <li><b>Automatic reminders</b> on WhatsApp before each booking cut down no-shows.</li>
      <li><b>A waitlist</b> fills cancelled slots without you making a single call.</li>
      <li><b>One calendar</b> shows every court, doctor, chair or room, so staff stop asking each other.</li>
      <li><b>Payments and invoices</b> match each booking, including GST bills if you need them.</li>
      <li><b>Simple reports</b> show your busiest and quietest hours, so you can price and plan better.</li>
    </ul>

    <h2>Turfs, clinics and others: what’s different</h2>
    <p><b>Turfs and courts</b> usually need hourly slots, peak and off-peak prices, monthly passes and team bookings. <b>Clinics</b> need appointments by doctor, visit types of different lengths, and patient details kept private and visible only to the right staff. <b>Salons and coaching centres</b> need staff-wise calendars, packages and batch timings. A good system follows how your business already runs, so your team doesn’t have to change to suit it.</p>

    <h2>Do you need one yet?</h2>
    <p>If you take more than a handful of bookings a day, have more than one court, room or staff calendar, or lose customers to slow replies, a booking system will usually pay for itself in recovered slots and saved time. If you only take a few bookings a week, a clear WhatsApp message with your timings may be enough for now.</p>

    <div className="callout">
      <p><b>Want to see what it would look like for your business?</b> Tell us how you take bookings today, and we’ll reply with a plan and a written quote.</p>
      <a className="btn btn--sm" href="/contact?need=A%20booking%20or%20appointment%20system"><span>Need a booking system?</span><i aria-hidden="true">→</i></a>
    </div>
  </article>
</main>
  );
}
