import type { Metadata } from 'next';
import Wordmark from '@/components/Wordmark';
import ZoomLayer from '@/components/ZoomLayer';

export const metadata: Metadata = {
  title: { absolute: 'How we build — your rules, one record, automation with a person in charge | Viyaan' },
  description: 'How Viyaan builds the solution behind the screens: your real business rules, one shared record, automation that hands exceptions to a person, and logic that survives a bad day.',
  alternates: { canonical: '/how-we-work' },
};

const STEPS = [
  { n: '01', h: 'We model your business, not a template.', t: 'Before any screen, we write down your real rules: who can book what, when, at what price, and what happens on a cancellation or a no-show. The software is built on those rules, so it behaves like your business and not like a generic app.', img: 'flow-board', alt: 'A sample workflow board showing every stage an enquiry moves through, each with its own rule', phone: false },
  { n: '02', h: 'One record, one truth.', t: 'Every enquiry, booking, payment and customer lives in one place. Your website, WhatsApp and your staff all read from it, so nothing is typed twice, no slot is sold twice, and no enquiry gets lost between tools.', img: 'crm-desktop', alt: 'A sample dashboard where enquiries, bookings and bills sit in one shared record', phone: false },
  { n: '03', h: 'Automate the routine. Hand over the exceptions.', t: 'The repeat decisions run on their own: confirmations, reminders, follow-ups, answers to common questions. Anything unusual goes to a person, with the full history in front of them, so you stay in control.', img: 'chat-phone', alt: 'A sample WhatsApp assistant that answers routine questions and hands the booking to staff', phone: true },
  { n: '04', h: 'Built for the bad day.', t: 'Double taps, cancellations, failed payments, a lost connection, two people booking the same slot. We design for these on purpose, so nothing is charged twice or silently lost, and your numbers can be trusted.', img: 'booking-desktop', alt: 'A sample booking calendar where taken slots are locked so they cannot be sold twice', phone: false },
];

const PAINS: [string, string][] = [
  ['“The price kept growing.”', 'One fixed price in writing before we start. Anything extra is quoted first, and only if you want it.'],
  ['“It took months, and then I heard nothing.”', 'The quote has dates, you see a working demo every week, and you can reach us directly on WhatsApp or phone.'],
  ['“My developer holds my domain and my data.”', 'Your domain, hosting, database and accounts are in your name from day one, and you pay those providers directly. Once the project is paid, the code, design and data are yours too. If you ever leave us, nothing changes for your customers.'],
  ['“Surprise renewals and extra fees.”', 'No commission, ever, on your bookings or sales. The first year of maintenance is free, then it is 25% of the project price per year. Domain, hosting, WhatsApp and AI usage are billed to you directly by the providers, at their own rates.'],
  ['“Double bookings and no-shows.”', 'A booked slot is locked so it cannot be sold twice. Advance payments and WhatsApp reminders cut down no-shows.'],
  ['“I cannot change anything myself.”', 'We are building a simple editor for small, safe changes, like a price or a photo. For anything bigger, you message us and it is covered by your maintenance.'],
];

export default function Page() {
  return (
<main id="main" className="hww">
  <header className="page__head hww__head">
    <p className="eyebrow"><i></i>How we work</p>
    <p className="hook">Before you hire anyone to build your software, ask them these four things.</p>
    <h1 className="disp">Wonder how <em>we work?</em></h1>
    <p className="page__lead">A good business solution is not a nicer screen. It is the logic underneath. Here is how we build it.</p>
    <p className="hww__cue" aria-hidden="true">Scroll <i>↓</i></p>
  </header>

  {STEPS.map((s, i) => (
    <section key={s.n} className="scene" data-scene aria-labelledby={`h-${s.n}`}>
      <div className="scene__pin">
        <div className="scene__txt">
          <p className="scene__no reveal"><b>{s.n}</b><span>/ 04</span><span className="scene__bar"><i></i></span></p>
          <h2 id={`h-${s.n}`} className="disp reveal">{s.h}</h2>
          <p className="scene__lead reveal">{s.t}</p>
        </div>
        <div className="scene__vis">
          {s.phone ? (
            <img decoding="async" data-zoom="" tabIndex={0} className="vis-phone" src={`/screens/${s.img}.webp`} alt={s.alt} width={1290} height={2796} loading={i === 0 ? 'eager' : 'lazy'} />
          ) : (
            <div className="dev dev--wide">
              <div className="dev__bar"><i></i><i></i><i></i><span>Sample screen</span></div>
              <div className="dev__view"><img decoding="async" data-zoom="" tabIndex={0} className="pan" src={`/screens/${s.img}.webp`} alt={s.alt} width={3300} height={2100} loading={i === 0 ? 'eager' : 'lazy'} /></div>
            </div>
          )}
        </div>
      </div>
    </section>
  ))}

  <section className="hww__fix" aria-labelledby="h-fix">
    <h2 id="h-fix" className="disp svc__h2">What goes wrong elsewhere. <em>What we do instead.</em></h2>
    <div className="svc__logic">
      {PAINS.map(([h, a]) => <div key={h} className="reveal"><b>{h}</b><p>{a}</p></div>)}
    </div>
  </section>

  <section className="hww__roles" aria-labelledby="h-roles">
    <h2 id="h-roles" className="disp svc__h2">What we do. <em>What we ask of you.</em></h2>
    <div className="hww__cols">
      <div className="reveal">
        <h3 className="h-small">We do</h3>
        <ul className="svc__list">
          <li>Write down your real rules and build the solution on them</li>
          <li>Show you a working prototype and a written quote within 7 days</li>
          <li>Show a working demo every week while we build</li>
          <li>Launch it, train your team, and keep your data private</li>
        </ul>
      </div>
      <div className="reveal">
        <h3 className="h-small">We ask of you</h3>
        <ul className="svc__list">
          <li>A few lines about your business and what slows it down</li>
          <li>Your real rules: prices, timings, what happens on a cancellation</li>
          <li>Ten minutes a week to try the demo and tell us what to change</li>
          <li>Your logo, photos and wording, if you have them</li>
        </ul>
      </div>
    </div>
    <p className="svc__more reveal"><a className="more" href="/services/websites">See what we build <i aria-hidden="true">→</i></a></p>
  </section>

  <section className="finale" aria-labelledby="h-fin">
    <div className="finale__card reveal">
      <Wordmark className="wm--fin" />
      <h2 id="h-fin" className="disp">Ready to see <em>yours?</em></h2>
      <p>Tell us your idea. In 7 days you get a prototype to preview and a written quote. It’s free, and you decide afterwards.</p>
      <div className="finale__actions">
        <a className="btn btn--demo" href="/contact" data-track="demo_click"><span>Get your free demo</span><i aria-hidden="true">→</i></a>
      </div>
    </div>
  </section>
  <ZoomLayer />
</main>
  );
}
