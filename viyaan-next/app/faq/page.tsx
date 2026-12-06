import type { Metadata } from 'next';
import { fillPrices, getFaqs, getPrices } from '@/lib/content';
import { Rich } from '@/lib/rich';

export const metadata: Metadata = {
  title: { absolute: 'FAQ — questions about prices, timing and ownership | Viyaan' },
  description: 'Answers about the free preview, what a project costs, how long it takes, who owns the code and data, and what happens after launch.',
  alternates: { canonical: '/faq' },
};

export default async function Page() {
  const [faqs, prices] = await Promise.all([getFaqs(), getPrices()]);
  return (
    <main id="main">
  <section className="faq" id="faq" aria-labelledby="h-faq">
    <div className="head">
      <p className="eyebrow"><i></i>Questions</p>
      <h1 id="h-faq" className="disp">Good to know <em>before you ask.</em></h1>
      <p className="head__side">Still unsure? Send us a message. There are no silly questions.</p>
    </div>
    <div className="faq__list">
      {!faqs ? <p className="muted">The questions could not be loaded just now. Message us on <a href="/contact">the contact page</a> and we will answer you directly.</p>
        : faqs.map((f) => <details key={f.id}><summary>{f.question}</summary><Rich text={fillPrices(f.answer, prices)} /></details>)}
    </div>
  </section>
      {faqs && faqs.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org', '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: fillPrices(f.answer, prices).replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '') } })),
        }).replace(/</g, '\u003c') }} />
      )}
    </main>
  );
}
