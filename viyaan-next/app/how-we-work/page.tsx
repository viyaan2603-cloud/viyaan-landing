import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: 'How we work — clear steps, a fixed price, a demo every week | Viyaan' },
  description: 'How Viyaan builds your project: a free call, a written plan with a fixed price, a working demo every week, then launch and training. You own the code and the data.',
  alternates: { canonical: '/how-we-work' },
};

const STEPS = [
  { n: '01', h: 'Understand', t: 'A free call to see how you work today and what slows you down. Plain words, no jargon.', img: 'brief', alt: 'Sample call notes for a café: what we heard and what would help most', w: 2400, hh: 1500 },
  { n: '02', h: 'Define', t: 'A written plan with the features, a fixed price and the dates, agreed before we start.', img: 'plan', alt: 'Sample written plan with features, a six-week timeline and sign-off', w: 2400, hh: 1500 },
  { n: '03', h: 'Build', t: 'A working demo every week. You see it grow and shape it as we go.', img: 'demo', alt: 'Sample week three demo with progress and the owner’s feedback', w: 2400, hh: 1500 },
  { n: '04', h: 'Hand over', t: 'Launch, training for your team, and support after. The code and the data are yours.', img: 'cafe-desktop', alt: 'The finished sample café website, live', w: 2400, hh: 2340 },
];

export default function Page() {
  return (
<main id="main" className="hww">
  <header className="page__head hww__head">
    <p className="eyebrow"><i></i>How we work</p>
    <h1 className="disp">Wonder how <em>we work?</em></h1>
    <p className="page__lead">Follow one sample project, a café website, from the first call to launch. Four steps, no surprises.</p>
    <p className="hww__cue" aria-hidden="true">Scroll <i>↓</i></p>
  </header>

  {STEPS.map((s, i) => (
    <section key={s.n} className="scene" data-scene aria-labelledby={`h-${s.n}`}>
      <div className="scene__pin">
        <div className="scene__txt">
          <p className="scene__no reveal"><b>{s.n}</b> / 04 <span className="scene__bar"><i></i></span></p>
          <h2 id={`h-${s.n}`} className="disp reveal">{s.h}</h2>
          <p className="scene__lead reveal">{s.t}</p>
        </div>
        <div className="scene__vis">
          <div className="dev dev--wide">
            <div className="dev__bar"><i></i><i></i><i></i><span>Sample project · Kaapi House</span></div>
            <div className="dev__view"><img className={i === 3 ? 'pan pan--tall' : 'pan'} src={`/screens/${s.img}.webp`} alt={s.alt} width={s.w} height={s.hh} loading={i === 0 ? 'eager' : 'lazy'} /></div>
          </div>
        </div>
      </div>
    </section>
  ))}

  <section className="finale" aria-labelledby="h-fin">
    <div className="finale__card reveal">
      <p className="word vn" aria-hidden="true">Viyaan</p>
      <h2 id="h-fin" className="disp">Ready to see <em>yours?</em></h2>
      <p>Tell us your idea. In 7 days you get a prototype to preview and a written quote. It’s free, and you decide afterwards.</p>
      <div className="finale__actions">
        <a className="btn btn--demo" href="/contact"><span>Get your free demo</span><i aria-hidden="true">→</i></a>
        <a className="btn btn--ghost" href="tel:+917339129828"><span>Call +91 73391 29828</span><i aria-hidden="true">→</i></a>
      </div>
    </div>
  </section>
</main>
  );
}
