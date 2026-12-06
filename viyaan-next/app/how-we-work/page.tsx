import type { Metadata } from 'next';
import Wordmark from '@/components/Wordmark';

export const metadata: Metadata = {
  title: { absolute: 'How we work — a prototype first, one price, a demo every week | Viyaan' },
  description: 'How Viyaan works differently: you get a prototype and a written quote before you pay, one fixed price, a working demo every week, and you own the code and the data.',
  alternates: { canonical: '/how-we-work' },
};

const STEPS = [
  { n: '01', h: 'We show you first. You pay later.', t: 'Tell us your idea. Within 7 days you get a working prototype to look through, plus a written quote. Most studios ask for a deposit and show you work weeks later. We do it the other way round, and you decide afterwards.', img: 'cafe-desktop', alt: 'A sample prototype: a café website made before any payment', w: 3300, hh: 3300 },
  { n: '02', h: 'One price, in writing.', t: 'The quote lists the features, the dates and a fixed price, agreed before we start. No hourly meter. Extra ideas are quoted separately, and only if you want them.', img: 'plan', alt: 'Sample written quote with features, a timeline and a fixed price', w: 3200, hh: 2000 },
  { n: '03', h: 'You watch it grow.', t: 'A working demo every week, not a status report. You click through it, tell us what to change, and nothing is a surprise on launch day.', img: 'demo', alt: 'Sample weekly demo with progress and the owner’s feedback', w: 3200, hh: 2000 },
  { n: '04', h: 'You keep everything.', t: 'The code, the design and your customers’ data are yours from day one. No lock-in: if you ever want to take it elsewhere, you can.', img: 'crm-desktop', alt: 'A sample business dashboard whose data belongs to the owner', w: 3300, hh: 2100 },
];

export default function Page() {
  return (
<main id="main" className="hww">
  <header className="page__head hww__head">
    <p className="eyebrow"><i></i>How we work</p>
    <h1 className="disp">Wonder how <em>we work?</em></h1>
    <p className="page__lead">Most studios start with a contract. We start with a prototype. Here is what that changes for you.</p>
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
          <div className="dev dev--wide">
            <div className="dev__bar"><i></i><i></i><i></i><span>Sample screen</span></div>
            <div className="dev__view"><img className={i === 3 ? 'pan pan--tall' : 'pan'} src={`/screens/${s.img}.webp`} alt={s.alt} width={s.w} height={s.hh} loading={i === 0 ? 'eager' : 'lazy'} /></div>
          </div>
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
</main>
  );
}
