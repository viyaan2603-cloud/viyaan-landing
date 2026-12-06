import type { Metadata } from 'next';
import Wordmark from '@/components/Wordmark';
import ZoomLayer from '@/components/ZoomLayer';

export const metadata: Metadata = {
  title: { absolute: 'How we design — simple, phone-first, WhatsApp-ready, private | Viyaan' },
  description: 'How Viyaan designs its products: simple enough to use on day one, phone-first, built around WhatsApp, and private and owned by you.',
  alternates: { canonical: '/how-we-work' },
};

const STEPS = [
  { n: '01', h: 'Simple enough to use on day one.', t: 'Every screen shows only what the person needs right now: fewer buttons, fewer options, plain words. Your staff should not need training to find the next step, and your customers should never wonder what to tap.', img: 'crm-desktop', alt: 'A sample business dashboard with one clear next step on every screen', phone: false },
  { n: '02', h: 'Phone first, because your customers are.', t: 'Most of your customers will meet you on a phone, often on a weak connection. So we design for the small screen first: large buttons, short forms, and pages that load fast.', img: 'booking-phone', alt: 'A sample turf booking app designed for the phone: pick a time and pay in a few taps', phone: true },
  { n: '03', h: 'Where your customers already are.', t: 'People answer WhatsApp, not new apps. So reminders, confirmations and answers go out on WhatsApp, in your voice, and your team steps in only when it matters.', img: 'chat-phone', alt: 'A sample WhatsApp assistant answering a booking question and notifying the staff', phone: true },
  { n: '04', h: 'Private and yours by default.', t: 'Each person sees only what their job needs. Your customers’ details stay private, and the code, the design and the data belong to you, with no lock-in.', img: 'retention-desktop', alt: 'A sample customer dashboard whose data belongs to the business owner', phone: false },
];

export default function Page() {
  return (
<main id="main" className="hww">
  <header className="page__head hww__head">
    <p className="eyebrow"><i></i>How we work</p>
    <h1 className="disp">Wonder how <em>we work?</em></h1>
    <p className="page__lead">It is not about steps. It is how we design every product we build, so your team and your customers actually use it.</p>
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
            <img data-zoom="" tabIndex={0} className="vis-phone" src={`/screens/${s.img}.webp`} alt={s.alt} width={1290} height={2796} loading={i === 0 ? 'eager' : 'lazy'} />
          ) : (
            <div className="dev dev--wide">
              <div className="dev__bar"><i></i><i></i><i></i><span>Sample screen</span></div>
              <div className="dev__view"><img data-zoom="" tabIndex={0} className="pan" src={`/screens/${s.img}.webp`} alt={s.alt} width={3300} height={2100} loading={i === 0 ? 'eager' : 'lazy'} /></div>
            </div>
          )}
        </div>
      </div>
    </section>
  ))}

  <section className="finale" aria-labelledby="h-fin">
    <div className="finale__card reveal">
      <Wordmark className="wm--fin" />
      <h2 id="h-fin" className="disp">Ready to see <em>yours?</em></h2>
      <p>Tell us your idea. In 7 days you get a prototype to preview and a written quote. It’s free, and you decide afterwards.</p>
    </div>
  </section>
  <ZoomLayer />
</main>
  );
}
