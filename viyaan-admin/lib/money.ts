export type Item = { qty: number | string; rate: number | string };
const r2 = (n: number) => Math.round(n * 100) / 100;

// Subtotal, tax and total for a quote or invoice. Tax is whatever percentage you type; 0 by default.
export function totals(items: Item[], taxPercent: number | string) {
  const subtotal = r2(items.reduce((a, i) => a + Number(i.qty) * Number(i.rate), 0));
  const tax = r2((subtotal * Number(taxPercent || 0)) / 100);
  return { subtotal, tax, total: r2(subtotal + tax) };
}
export const DOC_KIND: Record<string, string> = { quote: 'Quote', invoice: 'Invoice' };
export const DOC_STATUS: Record<string, string> = { draft: 'Draft', sent: 'Sent', accepted: 'Accepted', declined: 'Declined', paid: 'Paid', void: 'Cancelled' };
export const QUOTE_STATUS = ['draft', 'sent', 'accepted', 'declined', 'void'];
export const INVOICE_STATUS = ['draft', 'sent', 'paid', 'void'];
export const EXPENSE_CATEGORY: Record<string, string> = { domain: 'Domain', hosting: 'Hosting', tools: 'Tools and subscriptions', software: 'Software and assets', other: 'Other' };
export const RENEWAL_KIND: Record<string, string> = { domain: 'Domain', hosting: 'Hosting', maintenance: 'Maintenance plan', other: 'Other' };
