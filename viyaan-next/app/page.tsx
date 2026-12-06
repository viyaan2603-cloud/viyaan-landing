import type { Metadata } from 'next';
import Wordmark from '@/components/Wordmark';
import ZoomLayer from '@/components/ZoomLayer';

export const metadata: Metadata = {
  title: { absolute: 'Viyaan — Websites, Booking Systems, Software & AI Automation | Chidambaram' },
  description: 'Viyaan is a software and AI studio. Websites that bring customers, booking and appointment systems for turfs and clinics, business software, AI automation and retention systems.',
  alternates: { canonical: '/' },
};

// One scene of the scroll story: text on the left, a sample screen on the right that moves as you scroll.
function No({ a, b }: { a: string; b?: string }) {
  return <p className="scene__no reveal"><b>{a}</b>{b ? <span>{b}</span> : null}<span className="scene__bar"><i></i></span></p>;
}


const WORK: { src: string; kind: 'wide' | 'phone'; title: string; sub: string }[] = [
  { src: 'cafe-desktop', kind: 'wide', title: 'Café website', sub: 'Menu, today’s picks and table booking' },
  { src: 'cafe-phone', kind: 'phone', title: 'Café on a phone', sub: 'The same site, built phone-first' },
  { src: 'booking-desktop', kind: 'wide', title: 'Turf booking page', sub: 'Live slots and an advance payment' },
  { src: 'booking-phone', kind: 'phone', title: 'Turf booking app', sub: 'Pick a time, pay, done' },
  { src: 'crm-desktop', kind: 'wide', title: 'Front-desk software', sub: 'Enquiries, bookings and bills in one view' },
  { src: 'crm-phone', kind: 'phone', title: 'Software on the go', sub: 'Follow-ups from your pocket' },
  { src: 'chat-phone', kind: 'phone', title: 'WhatsApp assistant', sub: 'Answers and books at 2 AM' },
  { src: 'flow-board', kind: 'wide', title: 'Workflow board', sub: 'Every enquiry, every stage' },
  { src: 'retention-desktop', kind: 'wide', title: 'Retention dashboard', sub: 'Renewals and win-backs on autopilot' },
  { src: 'app-phone', kind: 'phone', title: 'Customer app', sub: 'Your brand, in their pocket' },
];

export default function Page() {
  return (
<main id="main">
  <section className="hero" aria-labelledby="h-hero">
    <div className="hero__panel">
      <svg className="hero__lines" viewBox="0 0 1200 700" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength="1" className="draw" d="M-20 520 C 220 470, 380 600, 620 520 S 980 380, 1220 430" />
        <path pathLength="1" className="draw draw--late" d="M-20 610 C 260 560, 460 660, 700 600 S 1040 500, 1220 540" />
      </svg>
      <div className="hero__copy">
        <p className="pill"><i></i>Software &amp; AI studio · Chidambaram</p>
        <h1 id="h-hero" className="disp">We build the tools <em>your business runs on.</em></h1>
        <p className="lead">Websites that bring customers. Bookings that run themselves. Software for your day, AI for the repeat work, and systems that bring customers back.</p>
        <p className="offer-line"><b>Free:</b> tell us your idea and get a prototype to preview and a written quote within 7 days.</p>
        <div className="actions">
          <a className="btn btn--cue" href="#explore"><span>See what we build</span><i aria-hidden="true">↓</i></a>
        </div>
      </div>
      <div className="hero__stage" aria-hidden="true">
        <div className="stage__win" data-par="18">
          <div className="stage__bar"><i></i><i></i><i></i><span>kaapihouse.in</span></div>
          <img decoding="async" src="/screens/cafe-desktop.webp" alt="" width="3300" height="3300" fetchPriority="high" />
        </div>
        <div className="stage__phone" data-par="46"><img decoding="async" src="/screens/booking-phone.webp" alt="" width="1290" height="2796" /></div>
        <div className="stage__note" data-par="30">
          <span className="stage__av">RK</span>
          <div><b>New enquiry · 2 min ago</b><p>Ravi Kumar: wedding party of 40 on 21 Dec. Wants a quote.</p></div>
        </div>
        <p className="stage__cap">Sample screens we designed</p>
      </div>
    </div>
    <div className="wm-wrap" data-par="-24"><Wordmark /></div>
  </section>

  <span id="explore" className="anchor"></span>

  {/* 1 · the problem */}
  <section className="scene scene--dark" data-scene aria-labelledby="h-s0">
    <div className="scene__pin">
      <div className="scene__txt">
        <No a="The problem" />
        <p className="hook reveal">Last week, how many enquiries did you lose without even knowing?</p>
        <p className="eyebrow reveal"><i></i>Why businesses call us</p>
        <h2 id="h-s0" className="disp reveal">Customers reach you <em>everywhere.</em></h2>
        <p className="scene__lead reveal">WhatsApp, Instagram, missed calls, notebooks, a spreadsheet nobody trusts. Enquiries get lost between them, and lost enquiries are lost money.</p>
        <p className="scene__lead reveal"><b>Our five services bring it all into one place that runs itself.</b></p>
      </div>
      <div className="scene__vis">
        <div className="vis-stack">
          <img decoding="async" data-zoom="" tabIndex={0} className="vis-notes" src="/screens/notifications.webp" alt="Sample phone notifications: unread WhatsApp chats, missed calls, a spreadsheet with seven versions and a booking request in an inbox nobody checks" width="3200" height="2000" />
          <p className="vis-cap">Sample: where enquiries get lost</p>
        </div>
      </div>
    </div>
  </section>

  {/* 2 · websites */}
  <section className="scene" id="websites" data-scene aria-labelledby="h-s1">
    <div className="scene__pin">
      <div className="scene__txt">
        <No a="Service 1" b="/ 5" />
        <p className="hook reveal">Your next customer is searching right now. What do they find?</p>
        <p className="eyebrow reveal"><i></i>Websites</p>
        <h2 id="h-s1" className="disp reveal">A website that <em>brings customers.</em></h2>
        <p className="scene__lead reveal">Fast on a phone, easy to find on Google, and built so a visitor can order, book or call in two taps.</p>
        <p className="reveal"><a className="more" href="/services/websites">See how it works <i aria-hidden="true">→</i></a></p>
      </div>
      <div className="scene__vis">
        <div className="dev dev--wide">
          <div className="dev__bar"><i></i><i></i><i></i><span>kaapihouse.in</span></div>
          <div className="dev__view"><img decoding="async" data-zoom="" tabIndex={0} className="pan pan--tall" src="/screens/cafe-desktop.webp" alt="Sample café website: menu, today’s favourites and a table booking bar" width="3300" height="3300" /></div>
        </div>
        <p className="vis-cap">Sample café website</p>
      </div>
    </div>
  </section>

  {/* 3 · bookings */}
  <section className="scene" id="bookings" data-scene aria-labelledby="h-s2">
    <div className="scene__pin">
      <div className="scene__txt">
        <No a="Service 2" b="/ 5" />
        <p className="hook reveal">How many times today did you type “yes, 7 PM is free”?</p>
        <p className="eyebrow reveal"><i></i>Booking systems</p>
        <h2 id="h-s2" className="disp reveal">Bookings that <em>run themselves.</em></h2>
        <p className="scene__lead reveal">Customers see the free slots, book and pay an advance online. A WhatsApp reminder goes out before they arrive. For turfs, clinics, salons and studios.</p>
        <p className="reveal"><a className="more" href="/services/booking-systems">See how it works <i aria-hidden="true">→</i></a></p>
      </div>
      <div className="scene__vis">
        <img decoding="async" data-zoom="" tabIndex={0} className="vis-phone" src="/screens/booking-phone.webp" alt="Sample turf booking app: pick a day and a time, then pay a small advance to hold the slot" width="1290" height="2796" />
        <div className="chip chip--a"><span className="chip__dot"></span><div><b>Reminder sent</b><p>WhatsApp · 2 hours before</p></div></div>
        <div className="chip chip--b"><span className="chip__dot chip__dot--gold"></span><div><b>₹500 received</b><p>Fri 18 Dec · 7 PM · Turf A</p></div></div>
        <p className="vis-cap">Sample turf booking app</p>
      </div>
    </div>
  </section>

  {/* 4 · software */}
  <section className="scene" id="software" data-scene aria-labelledby="h-s3">
    <div className="scene__pin">
      <div className="scene__txt">
        <No a="Service 3" b="/ 5" />
        <p className="hook reveal">Right now, can you say exactly who needs a call back today?</p>
        <p className="eyebrow reveal"><i></i>Business software</p>
        <h2 id="h-s3" className="disp reveal">Software for <em>your day.</em></h2>
        <p className="scene__lead reveal">Enquiries, customers, bookings, bills and GST in one screen your team actually uses. Built around how you work, not the other way round.</p>
        <p className="reveal"><a className="more" href="/services/business-software">See how it works <i aria-hidden="true">→</i></a></p>
      </div>
      <div className="scene__vis">
        <div className="dev dev--wide">
          <div className="dev__bar"><i></i><i></i><i></i><span>Front desk · sample data</span></div>
          <div className="dev__view"><img decoding="async" data-zoom="" tabIndex={0} className="pan pan--zoom" src="/screens/crm-desktop.webp" alt="Sample business dashboard: new enquiries, follow-ups due, confirmed bookings and bills paid, with enquiries moving across a board" width="3300" height="2100" /></div>
        </div>
        <div className="chip chip--c"><span className="chip__dot chip__dot--gold"></span><div><b>6 follow-ups today</b><p>2 overdue · reminders on</p></div></div>
        <p className="vis-cap">Sample front-desk software</p>
      </div>
    </div>
  </section>

  {/* 5 · AI */}
  <section className="scene" id="ai" data-scene aria-labelledby="h-s4">
    <div className="scene__pin">
      <div className="scene__txt">
        <No a="Service 4" b="/ 5" />
        <p className="hook reveal">It is 11 PM. A customer asks if you are open. Who answers?</p>
        <p className="eyebrow reveal"><i></i>AI &amp; automation</p>
        <h2 id="h-s4" className="disp reveal">Answers in seconds, <em>day and night.</em></h2>
        <p className="scene__lead reveal">An assistant on WhatsApp answers the questions you answer fifty times a day, takes the booking, and tells your staff. You step in only when it matters.</p>
        <p className="reveal"><a className="more" href="/services/ai-automation">See how it works <i aria-hidden="true">→</i></a></p>
      </div>
      <div className="scene__vis">
        <img decoding="async" data-zoom="" tabIndex={0} className="vis-phone" src="/screens/chat-phone.webp" alt="Sample WhatsApp assistant booking a table for four at 8 PM and notifying the staff" width="1290" height="2796" />
        <div className="chip chip--a"><span className="chip__dot"></span><div><b>Staff notified</b><p>Booking added · Meena</p></div></div>
        <p className="vis-cap">Sample AI assistant</p>
      </div>
    </div>
  </section>

  {/* 6 · retention */}
  <section className="scene" id="retention" data-scene aria-labelledby="h-s5">
    <div className="scene__pin">
      <div className="scene__txt">
        <No a="Service 5" b="/ 5" />
        <p className="hook reveal">Your best customers already know you. When did you last hear from them?</p>
        <p className="eyebrow reveal"><i></i>Retention</p>
        <h2 id="h-s5" className="disp reveal">Customers who <em>come back.</em></h2>
        <p className="scene__lead reveal">Renewal reminders, win-back messages and review requests go out on their own, so a one-time customer becomes a regular.</p>
        <p className="reveal"><a className="more" href="/services/customer-retention">See how it works <i aria-hidden="true">→</i></a></p>
      </div>
      <div className="scene__vis">
        <div className="dev dev--wide">
          <div className="dev__bar"><i></i><i></i><i></i><span>Retention · sample data</span></div>
          <div className="dev__view"><img decoding="async" data-zoom="" tabIndex={0} className="pan pan--zoom" src="/screens/retention-desktop.webp" alt="Sample retention dashboard: renewals due with reminders sent, and the share of customers who returned" width="3300" height="2100" /></div>
        </div>
        <div className="chip chip--c"><span className="chip__dot"></span><div><b>5 renewals collected</b><p>This week · no calls needed</p></div></div>
        <p className="vis-cap">Sample retention dashboard</p>
      </div>
    </div>
  </section>

  {/* our work: a pinned gallery that slides sideways as you scroll */}
  <section className="work" id="work" data-scene aria-labelledby="h-work">
    <div className="work__pin">
      <div className="work__head">
        <p className="hook reveal">Do not take our word for it. Look at the screens.</p>
        <p className="eyebrow reveal"><i></i>Our work</p>
        <h2 id="h-work" className="disp reveal">Real screens, <em>start to finish.</em></h2>
        <p className="reveal">These are samples for a few kinds of business. They show the quality, not the limit: yours would look like this, built around your business.</p>
        <div className="work__ctl"><button type="button" data-work-step="-1" aria-label="Previous screens">←</button><button type="button" data-work-step="1" aria-label="Next screens">→</button><span>Tap any screen to open it large</span></div>
      </div>
      <div className="work__track">
        {WORK.map((w) => (
          <figure key={w.src} className={`wcard wcard--${w.kind}`}>
            <img decoding="async" data-zoom="" tabIndex={0} src={`/screens/${w.src}.webp`} alt={`Sample: ${w.title}`} width={w.kind === 'phone' ? 1290 : 3300} height={w.kind === 'phone' ? 2796 : 2100} loading="lazy" />
            <figcaption><b>{w.title}</b><span>{w.sub}</span></figcaption>
          </figure>
        ))}
      </div>
    </div>
  </section>

  <section className="anybiz" aria-labelledby="h-any">
    <div className="anybiz__card reveal">
      <h2 id="h-any" className="disp">Not a café or a turf? <em>No problem.</em></h2>
      <p>We build for any business that takes enquiries, bookings or repeat customers. Your free demo is made for <b>your</b> business, with your services, your name and your colours.</p>
      <ul className="anybiz__list" aria-label="Businesses we build for">
        {['Clinics', 'Salons', 'Gyms', 'Coaching centres', 'Shops', 'Restaurants', 'Turfs', 'Studios', 'Schools', 'Repair services', 'Your business'].map((b) => <li key={b}>{b}</li>)}
      </ul>
    </div>
  </section>

  <section className="promises" id="promises" aria-labelledby="h-promises">
    <h2 id="h-promises" className="sr">Our promises</h2>
    <div className="promises__row">
      <div className="reveal"><b className="disp">Fixed</b><p>One price in writing before any work starts. Extra ideas are quoted separately, only if you want them.</p></div>
      <div className="reveal"><b className="disp">Yours</b><p>You own the code, the design and your customers’ data. No lock-in.</p></div>
      <div className="reveal"><b className="disp">Weekly</b><p>A working demo every week, so there are no surprises on launch day.</p></div>
    </div>
    <p className="promises__more reveal"><a className="more" href="/how-we-work">See how we work <i aria-hidden="true">→</i></a></p>
  </section>

  <section className="finale" aria-labelledby="h-fin">
    <div className="finale__card reveal">
      <Wordmark className="wm--fin" />
      <h2 id="h-fin" className="disp">Your idea, on screen <em>in 7 days.</em></h2>
      <p>Tell us what you need. You get a prototype to preview and a written quote within 7 days. It’s free, and you decide afterwards.</p>
      <div className="finale__actions">
        <a className="btn btn--demo" href="/contact" data-track="demo_click"><span>Get your free demo</span><i aria-hidden="true">→</i></a>
      </div>
    </div>
  </section>
  <ZoomLayer />
</main>
  );
}
