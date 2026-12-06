import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: 'FAQ — questions about prices, timing and ownership | Viyaan' },
  description: 'Answers about the free preview, what a project costs, how long it takes, who owns the code and data, and what happens after launch.',
  alternates: { canonical: '/faq' },
};

export default function Page() {
  return (
    <main id="main">
  <section className="faq" id="faq" aria-labelledby="h-faq">
    <div className="head">
      <p className="eyebrow"><i></i>Questions</p>
      <h1 id="h-faq" className="disp">Good to know <em>before you ask.</em></h1>
      <p className="head__side">Still unsure? Send us a message. There are no silly questions.</p>
    </div>
    <div className="faq__list">
      <details><summary>What is the free preview?</summary><p>You tell us your idea, by WhatsApp, phone or the form. Within 7 days we send you a prototype you can look through, and a written quote with the price and the dates. You then decide whether to go ahead. If you don’t, you owe nothing. The preview stays ours until you hire and pay us, so it can’t be used or shown to another agency. See the <a href="/terms">terms</a>.</p></details>
      <details><summary>How much does a project cost?</summary><p>It depends on your problem, so tell us about it first. Roughly, websites start from ₹15,000, booking systems from ₹35,000, business software from ₹75,000, automation from ₹20,000 and customer win-back systems from ₹15,000. These are starting points, not quotes. The price differs based on your requirements, such as the features you need, the number of pages, or links to other systems. Tell us your problem and your budget, and we plan the features that fit it. You get a written quote with the price and the dates before any work starts, and you decide whether to go ahead. Domain and hosting are charged at cost.</p></details>
      <details><summary>How long does it take?</summary><p>The written plan includes the dates. Small websites are quicker than full software. You see a working demo every week, so you always know where it stands.</p></details>
      <details><summary>Can you build a booking system for my turf, clinic or salon?</summary><p>Yes. Customers see the free slots, book and pay an advance online, and get WhatsApp reminders. You see every court, room or staff calendar in one place, and cancelled slots can be offered to a waitlist.</p></details>
      <details><summary>I’m not technical. Is that a problem?</summary><p>Not at all. Tell us how your business works in your own words. We explain every step in plain language and train your team at hand-over.</p></details>
      <details><summary>Can you work with my existing website or tools?</summary><p>Usually, yes. We look at what you already use first, keep what works, and connect or replace only what slows you down.</p></details>
      <details><summary>Who owns the website, the code and the data?</summary><p>You do. The code, the design and your customers’ data are handed over to you, with no lock-in.</p></details>
      <details><summary>What happens after launch?</summary><p>We train your team and stay available for fixes and changes. Ongoing support and hosting can be added to your plan if you want them.</p></details>
      <details><summary>What happens to the details I send on this website?</summary><p>Your message goes to us through WhatsApp or email. We use it only to reply to you. Read the <a href="/privacy">privacy policy</a> for the details.</p></details>
    </div>
  </section>
    </main>
  );
}
