import 'server-only';

// Prices, questions and reviews come from the private database (managed in the Viyaan admin app).
// Only rows meant for the public are read, and only here on the server, with the server-only key.
// Pages refresh at most once a minute, so an edit in the admin is live within about a minute.
// If the database cannot be reached, these return null and the page shows a safe fallback: never stale or invented content.

const REVALIDATE = 60;

async function rows<T>(path: string): Promise<T[] | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  try {
    const res = await fetch(`${url}/rest/v1/${path}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(5000),
    });
    return res.ok ? ((await res.json()) as T[]) : null;
  } catch { return null; }
}

export type Price = { service_key: string; from_amount: number | null; line: string };
export type Faq = { id: string; question: string; answer: string };
export type Review = { id: string; created_at: string; name: string; business: string | null; service: string | null; rating: number; body: string };

export async function getPrices(): Promise<Record<string, Price> | null> {
  const r = await rows<Price>('site_prices?select=service_key,from_amount,line');
  return r && Object.fromEntries(r.map((p) => [p.service_key, p]));
}
export const getFaqs = () => rows<Faq>('faqs?select=id,question,answer&published=eq.true&order=position.asc,id.asc&limit=100');
export const getReviews = () => rows<Review>('reviews?select=id,created_at,name,business,service,rating,body&published=eq.true&order=created_at.desc&limit=100');

export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN');

// The line under each service card. Empty price means "quoted after the free preview".
export function priceLine(p: Price | undefined): string {
  if (!p) return 'We quote it after your free preview.';
  if (p.from_amount == null) return p.line || 'We quote it after your free preview.';
  return `From ${rupees(p.from_amount)}. ${p.line ? p.line + ' ' : ''}The price differs based on your requirements.`;
}
// {price_web} and similar inside a FAQ answer become the current price.
export function fillPrices(text: string, prices: Record<string, Price> | null): string {
  return text.replace(/\{price_(\w+)\}/g, (_, k: string) => {
    const a = prices?.[k]?.from_amount;
    return a != null ? rupees(a) : 'a price we quote after your free preview';
  });
}
