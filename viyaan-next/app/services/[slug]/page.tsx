import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ZoomLayer from '@/components/ZoomLayer';
import { SERVICES, bySlug } from '@/lib/services';
import { getPrices, rupees } from '@/lib/content';

export function generateStaticParams() { return SERVICES.map((s) => ({ slug: s.slug })); }
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = bySlug((await params).slug);
  if (!s) return {};
  return { title: { absolute: s.title }, description: s.description, alternates: { canonical: `/services/${s.slug}` } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const s = bySlug((await params).slug);
  if (!s) notFound();
  const amt = (await getPrices())?.[s.key]?.from_amount;
  const price = amt != null ? `From ${rupees(amt)}. The final price depends on what your business needs.` : 'We quote it after your free demo.';
  const demo = `/contact?need=${encodeURIComponent(s.need)}`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'Service', name: s.name, description: s.description,
    provider: { '@type': 'ProfessionalService', name: 'Viyaan Software & AI Studio' }, areaServed: 'IN',
  };
  const faq = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: s.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  const others = SERVICES.filter((x) => x.slug !== s.slug);
  return (
<main id="main" className="page page--wide svc">
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([ld, faq]).replace(/</g, '\\u003c') }} />
  <header className="page__head">
    <p className="eyebrow"><i></i>{s.name}</p>
    <p className="hook">{s.hook}</p>
    <h1 className="disp">{s.h1[0]} <em>{s.h1[1]}</em></h1>
    <p className="page__lead">{s.lead}</p>
    <p className="svc__cta"><a className="btn btn--demo" href={demo}><span>Get your free demo</span><i aria-hidden="true">→</i></a></p>
  </header>

  <section className="svc__row">
    <div className="svc__vis reveal">
      {s.phone
        ? <img decoding="async" data-zoom="" tabIndex={0} className="vis-phone" src={`/screens/${s.img}.webp`} alt={s.alt} width={1290} height={2796} />
        : <div className="dev dev--wide"><div className="dev__bar"><i></i><i></i><i></i><span>Sample screen</span></div><div className="dev__view"><img decoding="async" data-zoom="" tabIndex={0} className="pan" src={`/screens/${s.img}.webp`} alt={s.alt} width={3300} height={2100} /></div></div>}
      <p className="vis-cap">Sample screen. Tap to open it large.</p>
    </div>
    <div className="svc__txt">
      <h2 className="h-small reveal">What you get</h2>
      <ul className="svc__list reveal">{s.gets.map((g) => <li key={g}>{g}</li>)}</ul>
      <h2 className="h-small reveal">Who it is for</h2>
      <ul className="svc__chips reveal">{s.forWho.map((g) => <li key={g}>{g}</li>)}</ul>
    </div>
  </section>

  <section aria-labelledby="h-logic">
    <h2 id="h-logic" className="disp svc__h2">How we build <em>the logic.</em></h2>
    <div className="svc__logic">{s.logic.map(([h, t]) => <div key={h} className="reveal"><b>{h}</b><p>{t}</p></div>)}</div>
  </section>

  <section className="svc__price reveal" aria-labelledby="h-p">
    <h2 id="h-p" className="h-small">What it costs</h2>
    <p>{price}</p>
    <p className="muted">You get a written quote with the exact price in 7 days, free. The domain, hosting and any messaging or AI usage are billed to you directly by the providers, in your own accounts.</p>
  </section>

  <section aria-labelledby="h-q" className="faq">
    <h2 id="h-q" className="disp svc__h2">Common <em>questions.</em></h2>
    <div className="faq__list">{s.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
    <p className="svc__more"><a className="more" href="/faq">More questions and prices <i aria-hidden="true">→</i></a></p>
  </section>

  <section className="svc__others" aria-labelledby="h-o">
    <h2 id="h-o" className="h-small">Other things we build</h2>
    <ul>{others.map((o) => <li key={o.slug}><a href={`/services/${o.slug}`}>{o.name}</a></li>)}</ul>
  </section>
  <ZoomLayer />
</main>
  );
}
