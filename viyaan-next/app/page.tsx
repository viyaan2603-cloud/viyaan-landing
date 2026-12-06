import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: 'Viyaan — Websites, Booking Systems, Software & AI Automation' },
  description: 'Viyaan is a software and AI studio. Websites that bring customers, booking and appointment systems for turfs and clinics, business software, AI automation and retention systems.',
  alternates: { canonical: '/' },
};

// One scene of the scroll story: text on the left, a sample screen on the right that moves as you scroll.
function No({ n }: { n: string }) {
  return <p className="scene__no reveal"><b>{n}</b> / 06 <span className="scene__bar"><i></i></span></p>;
}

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
        <p className="pill"><i></i>Software &amp; AI studio</p>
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
          <img src="/screens/cafe-desktop.webp" alt="" width="2400" height="2340" fetchPriority="high" />
        </div>
        <div className="stage__phone" data-par="46"><img src="/screens/booking-phone.webp" alt="" width="860" height="1864" /></div>
        <div className="stage__note" data-par="30">
          <span className="stage__av">RK</span>
          <div><b>New enquiry · 2 min ago</b><p>Ravi Kumar: wedding party of 40 on 21 Dec. Wants a quote.</p></div>
        </div>
        <p className="stage__cap">Sample screens we designed</p>
      </div>
    </div>
    <p className="word vn" aria-hidden="true" data-par="-24">Viyaan</p>
  </section>

  <span id="explore" className="anchor"></span>

  {/* 1 · the problem */}
  <section className="scene scene--dark" data-scene aria-labelledby="h-s0">
    <div className="scene__pin">
      <div className="scene__txt">
        <No n="01" />
        <p className="eyebrow reveal"><i></i>Sound familiar?</p>
        <h2 id="h-s0" className="disp reveal">Customers reach you <em>everywhere.</em></h2>
        <p className="scene__lead reveal">WhatsApp, Instagram, missed calls, notebooks, a spreadsheet nobody trusts. Enquiries get lost between them, and lost enquiries are lost money.</p>
        <p className="scene__lead reveal"><b>We put it all in one place that runs itself.</b></p>
      </div>
      <div className="scene__vis">
        <div className="vis-stack">
          <img className="vis-notes" src="/screens/notifications.webp" alt="Sample phone notifications: unread WhatsApp chats, missed calls, a spreadsheet with seven versions and a booking request in an inbox nobody checks" width="1600" height="1000" loading="lazy" />
          <p className="vis-cap">Sample: where enquiries get lost</p>
        </div>
      </div>
    </div>
  </section>

  {/* 2 · websites */}
  <section className="scene" data-scene aria-labelledby="h-s1">
    <div className="scene__pin">
      <div className="scene__txt">
        <No n="02" />
        <p className="eyebrow reveal"><i></i>Websites</p>
        <h2 id="h-s1" className="disp reveal">A website that <em>brings customers.</em></h2>
        <p className="scene__lead reveal">Fast on a phone, easy to find on Google, and built so a visitor can order, book or call in two taps.</p>
        <a className="more reveal" href="/services#s-web">See websites <i aria-hidden="true">→</i></a>
      </div>
      <div className="scene__vis">
        <div className="dev dev--wide">
          <div className="dev__bar"><i></i><i></i><i></i><span>kaapihouse.in</span></div>
          <div className="dev__view"><img className="pan pan--tall" src="/screens/cafe-desktop.webp" alt="Sample café website: menu, today’s favourites and a table booking bar" width="2400" height="2340" loading="lazy" /></div>
        </div>
        <p className="vis-cap">Sample café website</p>
      </div>
    </div>
  </section>

  {/* 3 · bookings */}
  <section className="scene" data-scene aria-labelledby="h-s2">
    <div className="scene__pin">
      <div className="scene__txt">
        <No n="03" />
        <p className="eyebrow reveal"><i></i>Booking systems</p>
        <h2 id="h-s2" className="disp reveal">Bookings that <em>run themselves.</em></h2>
        <p className="scene__lead reveal">Customers see the free slots, book and pay an advance online. A WhatsApp reminder goes out before they arrive. For turfs, clinics, salons and studios.</p>
        <a className="more reveal" href="/services#s-book">See booking systems <i aria-hidden="true">→</i></a>
      </div>
      <div className="scene__vis">
        <img className="vis-phone" src="/screens/booking-phone.webp" alt="Sample turf booking app: pick a day and a time, then pay a small advance to hold the slot" width="860" height="1864" loading="lazy" />
        <div className="chip chip--a"><span className="chip__dot"></span><div><b>Reminder sent</b><p>WhatsApp · 2 hours before</p></div></div>
        <div className="chip chip--b"><span className="chip__dot chip__dot--gold"></span><div><b>₹500 received</b><p>Fri 18 Dec · 7 PM · Turf A</p></div></div>
        <p className="vis-cap">Sample turf booking app</p>
      </div>
    </div>
  </section>

  {/* 4 · software */}
  <section className="scene" data-scene aria-labelledby="h-s3">
    <div className="scene__pin">
      <div className="scene__txt">
        <No n="04" />
        <p className="eyebrow reveal"><i></i>Business software</p>
        <h2 id="h-s3" className="disp reveal">Software for <em>your day.</em></h2>
        <p className="scene__lead reveal">Enquiries, customers, bookings, bills and GST in one screen your team actually uses. Built around how you work, not the other way round.</p>
        <a className="more reveal" href="/services#s-soft">See business software <i aria-hidden="true">→</i></a>
      </div>
      <div className="scene__vis">
        <div className="dev dev--wide">
          <div className="dev__bar"><i></i><i></i><i></i><span>Front desk · sample data</span></div>
          <div className="dev__view"><img className="pan pan--zoom" src="/screens/crm-desktop.webp" alt="Sample business dashboard: new enquiries, follow-ups due, confirmed bookings and bills paid, with enquiries moving across a board" width="2400" height="1500" loading="lazy" /></div>
        </div>
        <div className="chip chip--c"><span className="chip__dot chip__dot--gold"></span><div><b>6 follow-ups today</b><p>2 overdue · reminders on</p></div></div>
        <p className="vis-cap">Sample front-desk software</p>
      </div>
    </div>
  </section>

  {/* 5 · AI */}
  <section className="scene" data-scene aria-labelledby="h-s4">
    <div className="scene__pin">
      <div className="scene__txt">
        <No n="05" />
        <p className="eyebrow reveal"><i></i>AI &amp; automation</p>
        <h2 id="h-s4" className="disp reveal">Answers in seconds, <em>day and night.</em></h2>
        <p className="scene__lead reveal">An assistant on WhatsApp answers the questions you answer fifty times a day, takes the booking, and tells your staff. You step in only when it matters.</p>
        <a className="more reveal" href="/services#s-ai">See AI &amp; automation <i aria-hidden="true">→</i></a>
      </div>
      <div className="scene__vis">
        <img className="vis-phone" src="/screens/chat-phone.webp" alt="Sample WhatsApp assistant booking a table for four at 8 PM and notifying the staff" width="860" height="1864" loading="lazy" />
        <div className="chip chip--a"><span className="chip__dot"></span><div><b>Staff notified</b><p>Booking added · Meena</p></div></div>
        <p className="vis-cap">Sample AI assistant</p>
      </div>
    </div>
  </section>

  {/* 6 · retention */}
  <section className="scene" data-scene aria-labelledby="h-s5">
    <div className="scene__pin">
      <div className="scene__txt">
        <No n="06" />
        <p className="eyebrow reveal"><i></i>Retention</p>
        <h2 id="h-s5" className="disp reveal">Customers who <em>come back.</em></h2>
        <p className="scene__lead reveal">Renewal reminders, win-back messages and review requests go out on their own, so a one-time customer becomes a regular.</p>
        <a className="more reveal" href="/services#s-ret">See retention systems <i aria-hidden="true">→</i></a>
      </div>
      <div className="scene__vis">
        <div className="dev dev--wide">
          <div className="dev__bar"><i></i><i></i><i></i><span>Retention · sample data</span></div>
          <div className="dev__view"><img className="pan pan--zoom" src="/screens/retention-desktop.webp" alt="Sample retention dashboard: renewals due with reminders sent, and the share of customers who returned" width="2400" height="1500" loading="lazy" /></div>
        </div>
        <div className="chip chip--c"><span className="chip__dot"></span><div><b>5 renewals collected</b><p>This week · no calls needed</p></div></div>
        <p className="vis-cap">Sample retention dashboard</p>
      </div>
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
      <p className="word vn" aria-hidden="true">Viyaan</p>
      <h2 id="h-fin" className="disp">Your idea, on screen <em>in 7 days.</em></h2>
      <p>Tell us what you need. You get a prototype to preview and a written quote within 7 days. It’s free, and you decide afterwards.</p>
      <div className="finale__actions">
        <a className="btn btn--demo" href="/contact"><span>Get your free demo</span><i aria-hidden="true">→</i></a>
        <a className="btn btn--ghost" href="tel:+917339129828"><span>Call +91 73391 29828</span><i aria-hidden="true">→</i></a>
      </div>
    </div>
  </section>
</main>
  );
}
