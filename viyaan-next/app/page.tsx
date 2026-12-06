import EnquiryForm from '@/components/EnquiryForm';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: "Viyaan — Websites, Booking Systems, Software & AI Automation" },
  description: "Viyaan is a software and AI studio. Websites that bring customers, booking and appointment systems for turfs and clinics, business software, AI automation and retention systems.",
  alternates: { canonical: "/" },
};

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
          <a className="btn" href="/contact"><span>Got an idea? See it in 7 days</span><i aria-hidden="true">→</i></a>
          <a className="btn btn--ghost" href="https://wa.me/917339129828?text=Hello%20Viyaan%2C%20I%27d%20like%20a%20free%20preview%20for%20my%20idea." target="_blank" rel="noopener"><span>Questions? Ask on WhatsApp</span><i aria-hidden="true">→</i></a>
        </div>
      </div>
      <div className="hero__stage" aria-hidden="true">
        <div className="stage__win">
          <div className="stage__bar"><i></i><i></i><i></i><span>kaapihouse.in</span></div>
          <img src="/screens/cafe-desktop.webp" alt="" width="2400" height="2340" fetchPriority="high" />
        </div>
        <div className="stage__phone"><img src="/screens/booking-phone.webp" alt="" width="860" height="1864" /></div>
        <div className="stage__note">
          <span className="stage__av">RK</span>
          <div><b>New enquiry · 2 min ago</b><p>Ravi Kumar: wedding party of 40 on 21 Dec. Wants a quote.</p></div>
        </div>
        <p className="stage__cap">Sample screens we designed</p>
      </div>
      <nav className="hero__index" aria-label="Services">
        <a href="/services#s-web"><b>01</b>Websites</a>
        <a href="/services#s-book"><b>02</b>Booking systems</a>
        <a href="/services#s-soft"><b>03</b>Business software</a>
        <a href="/services#s-ai"><b>04</b>AI &amp; automation</a>
        <a href="/services#s-ret"><b>05</b>Retention systems</a>
        <a href="/services#s-new"><b>06</b>New products</a>
      </nav>
    </div>
    <p className="word vn" aria-hidden="true">Viyaan</p>
  </section>

  
  <section className="preview" id="preview" aria-labelledby="h-preview">
    <div className="head reveal">
      <p className="eyebrow"><i></i>Free preview</p>
      <h2 id="h-preview" className="disp">Tell us your idea. <em>See it in 7 days.</em></h2>
      <p className="head__side">No need to decide first. See what we’d build and what it costs, then choose.</p>
    </div>
    <ol className="preview__row">
      <li className="reveal"><span className="disp">1</span><h3>Tell us your idea</h3><p>Message us on WhatsApp, call, or fill in the form. A few lines about your business is enough.</p></li>
      <li className="reveal"><span className="disp">2</span><h3>Get a prototype and a quote</h3><p>Within 7 days you receive a prototype to preview, and a written quote with the price and dates.</p></li>
      <li className="reveal"><span className="disp">3</span><h3>You decide</h3><p>Happy with it? We start the project. Not for you? You owe nothing.</p></li>
    </ol>
  </section>

  
  <section className="process" id="process" aria-labelledby="h-process">
    <div className="head reveal">
      <p className="eyebrow"><i></i>How we work</p>
      <h2 id="h-process" className="disp">Clear steps. <em>No surprises.</em></h2>
      <p className="head__side">Follow one sample project, a café website, from the first call to launch.</p>
    </div>
    <div className="steps">
      <svg className="steps__line" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" className="draw" d="M50 0 C 20 160, 80 330, 50 500 S 20 840, 50 1000" /></svg>
      <article className="step reveal"><div className="step__txt"><p className="num">01</p><h3>Understand</h3><p>A free call to see how you work today and what slows you down.</p></div><figure><img src="/screens/brief.webp" alt="Sample call notes for a café: what we heard and what would help most" loading="lazy" width={2400} height={1500} /></figure></article>
      <article className="step reveal"><div className="step__txt"><p className="num">02</p><h3>Define</h3><p>A written plan with the features, a fixed price and the dates, agreed before we start.</p></div><figure><img src="/screens/plan.webp" alt="Sample written plan with features, a six-week timeline and sign-off" loading="lazy" width={2400} height={1500} /></figure></article>
      <article className="step reveal"><div className="step__txt"><p className="num">03</p><h3>Build</h3><p>A working demo every week. You see it grow and shape it as we go.</p></div><figure><img src="/screens/demo.webp" alt="Sample week three demo with progress and the owner's feedback" loading="lazy" width={2400} height={1500} /></figure></article>
      <article className="step reveal"><div className="step__txt"><p className="num">04</p><h3>Hand over</h3><p>Launch, training for your team, and support after. The code and data are yours.</p></div><figure><img src="/screens/cafe-desktop.webp" alt="The finished sample café website, live" loading="lazy" width={1600} height={1560} /></figure></article>
    </div>
  </section>

  
  <section className="promises" id="promises" aria-labelledby="h-promises">
    <h2 id="h-promises" className="sr">Our promises</h2>
    <div className="promises__row">
      <div className="reveal"><b className="disp">Fixed</b><p>One price in writing before any work starts. Extra ideas are quoted separately, only if you want them.</p></div>
      <div className="reveal"><b className="disp">Yours</b><p>You own the code, the design and your customers’ data. No lock-in.</p></div>
      <div className="reveal"><b className="disp">Weekly</b><p>A working demo every week, so there are no surprises on launch day.</p></div>
    </div>
    <p className="promises__more reveal"><a className="more" href="/reviews">Read what clients say <i aria-hidden="true">→</i></a></p>
  </section>


  
  
  <section className="contact" id="contact" aria-labelledby="h-contact">
    <div className="contact__copy reveal">
      <p className="eyebrow"><i></i>Contact</p>
      <h2 id="h-contact" className="disp">Get your <em>free preview.</em></h2>
      <p>Tell us your problem and your budget, in a few lines. No technical words needed. We plan the solution to fit your budget, and you get a prototype to preview and a written quote within 7 days.</p>
      <ul className="direct">
        <li><span>WhatsApp</span><a href="https://wa.me/917339129828" target="_blank" rel="noopener">+91 73391 29828</a></li>
        <li><span>Call</span><a href="tel:+917339129828">+91 73391 29828</a></li>
        <li><span>Email</span><a href="mailto:viyaan2603@gmail.com">viyaan2603@gmail.com</a></li>
        <li><span>Based in</span><b>Chidambaram, Tamil Nadu, India</b></li>
      </ul>
    </div>
    <EnquiryForm />
  </section>
</main>
  );
}
