import Logo from '@/components/Logo';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: "Services — websites, booking, software and AI | Viyaan" },
  description: "What Viyaan builds: websites, booking and appointment systems, business software, AI automation, customer retention systems and new products.",
  alternates: { canonical: "/services" },
};

export default function Page() {
  return (
<main id="main">
  
  <section className="services" id="services" data-services="" aria-labelledby="h-services">
    <div className="head">
      <p className="eyebrow"><i></i>What we build</p>
      <h1 id="h-services" className="disp">Everything your business needs, <em>under one roof.</em></h1>
      <p className="head__side">Pick one thing, or let us run the whole lot. Every project starts with a free call and a written plan.</p>
    </div>
    <svg className="rule" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" className="draw" d="M0 20 C 300 4, 500 36, 800 18 S 1100 10, 1200 22" /></svg>

    <div className="cards">
      <article id="s-web" className="card card--wide reveal">
        <div className="card__shot shot--site"><img src="/screens/cafe-desktop.webp" alt="A sample café website with menu, prices and table booking" loading="lazy" width={1600} height={1560} /><img className="shot__phone" src="/screens/cafe-phone.webp" alt="" loading="lazy" width={860} height={1864} /></div>
        <div className="card__body">
          <p className="num">01</p>
          <h3>Websites &amp; growth</h3>
          <p>A fast website that turns a Google search into a booking, an order or a call. Built for the phone first.</p>
          <ul><li>Websites &amp; online stores</li><li>Menus, catalogues &amp; payments</li><li>Google Business &amp; local SEO</li></ul>
          <p className="from">From ₹15,000. What should your website do for you? The price differs based on your requirements.</p>
          <a className="more" href="/contact?need=A%20website%20or%20digital%20marketing">Need a website? <i aria-hidden="true">→</i></a>
        </div>
      </article>

      <article id="s-book" className="card card--wide card--flip reveal">
        <div className="card__shot shot--book"><picture><source media="(max-width: 640px)" srcSet="/screens/booking-phone.webp" width={860} height={1864} /><img src="/screens/booking-desktop.webp" alt="A sample booking calendar for a turf, with courts, time slots, paid bookings and automatic reminders" loading="lazy" width={1600} height={1000} /></picture></div>
        <div className="card__body">
          <p className="num">02 <span className="new">New</span></p>
          <h3>Booking &amp; appointment systems</h3>
          <p>For turfs, clinics, salons, coaching centres and any business that runs on time slots. Customers pick a free slot and pay online. Reminders, confirmations and waitlists run on their own.</p>
          <ul><li>Online slot booking &amp; advance payment</li><li>WhatsApp reminders &amp; confirmations</li><li>Staff, court &amp; doctor calendars</li><li>Cancellations refilled from a waitlist</li></ul>
          <p className="from">From ₹35,000. How do your bookings run today? The price differs based on your requirements.</p>
          <a className="more" href="/contact?need=A%20booking%20or%20appointment%20system">Need a booking system? <i aria-hidden="true">→</i></a>
        </div>
      </article>

      <article id="s-soft" className="card reveal">
        <div className="card__shot"><picture><source media="(max-width: 640px)" srcSet="/screens/crm-phone.webp" width={860} height={1864} /><img src="/screens/crm-desktop.webp" alt="A sample business dashboard with enquiries, bookings and payments" loading="lazy" width={1600} height={1000} /></picture></div>
        <div className="card__body">
          <p className="num">03</p>
          <h3>Business software</h3>
          <p>Customers, bills and staff in one place, shaped around how your team already works.</p>
          <ul><li>CRM &amp; enquiry tracking</li><li>GST billing &amp; payments</li><li>Staff, tasks &amp; dashboards</li></ul>
          <p className="from">From ₹75,000. What slows your team down? The price differs based on your requirements.</p>
          <a className="more" href="/contact?need=Software%20for%20my%20business">Need software for your business? <i aria-hidden="true">→</i></a>
        </div>
      </article>

      <article id="s-ai" className="card reveal">
        <div className="card__shot"><picture><source media="(max-width: 640px)" srcSet="/screens/chat-phone.webp" width={860} height={1864} /><img src="/screens/flow-board.webp" alt="A sample automation: a customer’s WhatsApp question is answered and a table is booked automatically" loading="lazy" width={1600} height={1000} /></picture></div>
        <div className="card__body">
          <p className="num">04</p>
          <h3>AI &amp; automation</h3>
          <p>Every enquiry answered in seconds, day or night. Anything important goes to a person on your team.</p>
          <ul><li>WhatsApp &amp; website chat</li><li>Automatic follow-ups</li><li>Works with your tools</li></ul>
          <p className="from">From ₹20,000. Which questions repeat every day? The price differs based on your requirements.</p>
          <a className="more" href="/contact?need=AI%20or%20workflow%20automation">Need automation for your business? <i aria-hidden="true">→</i></a>
        </div>
      </article>

      <article id="s-ret" className="card reveal">
        <div className="card__shot"><picture><source media="(max-width: 640px)" srcSet="/screens/retention-phone.webp" width={860} height={1864} /><img src="/screens/retention-desktop.webp" alt="A sample retention dashboard with renewals, rewards and returning members" loading="lazy" width={1600} height={1000} /></picture></div>
        <div className="card__body">
          <p className="num">05 <span className="new">New</span></p>
          <h3>Retention systems</h3>
          <p>Remind, reward and welcome customers back, automatically. For gyms, salons, clinics, cafés and tuition centres.</p>
          <ul><li>Renewal &amp; dues reminders</li><li>Loyalty points &amp; member cards</li><li>Win-back offers &amp; reviews</li></ul>
          <p className="from">From ₹15,000. Who stopped coming back? The price differs based on your requirements.</p>
          <a className="more" href="/contact?need=A%20customer%20retention%20system">Losing customers? Bring them back <i aria-hidden="true">→</i></a>
        </div>
      </article>

      <article id="s-new" className="card reveal">
        <div className="card__shot shot--app"><figure><img src="/screens/app-wire.webp" alt="Wireframe of a sample booking app" loading="lazy" width={860} height={1864} /><figcaption>Wireframe</figcaption></figure><span className="shot__arrow" aria-hidden="true">→</span><figure><img src="/screens/app-phone.webp" alt="The same sample booking app, finished" loading="lazy" width={860} height={1864} /><figcaption>Finished</figcaption></figure></div>
        <div className="card__body">
          <p className="num">06</p>
          <h3>New products</h3>
          <p>Have an app or SaaS idea? We build a focused first version real people can use, then improve it.</p>
          <ul><li>Design &amp; prototypes</li><li>Mobile &amp; web apps</li><li>Launch &amp; support</li></ul>
          <p className="from">Tell us your idea. We quote it after your free preview.</p>
          <a className="more" href="/contact?need=A%20new%20product%20or%20app">Have an idea? Build it with us <i aria-hidden="true">→</i></a>
        </div>
      </article>
    </div>
    <p className="sample-note">Screens show sample projects with sample data. Prices are starting points, not final quotes. They differ based on your requirements, so tell us your problem and we will give the exact amount in writing, after your free preview and before any work starts.</p>
  </section>

</main>
  );
}
