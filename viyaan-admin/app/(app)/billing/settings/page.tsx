import { saveBusiness } from '@/app/actions';
import MoneyTabs from '@/components/MoneyTabs';
import { requireAdmin } from '@/lib/auth';

export const metadata = { title: 'Business details' };

export default async function Settings({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { supabase } = await requireAdmin();
  const { saved } = await searchParams;
  const { data: b } = await supabase.from('business_settings').select('*').eq('id', 1).maybeSingle();
  return (
    <main>
      <header className="pagehead"><span className="eyebrow">Money</span><h1>Business details</h1><p className="muted">These appear at the top and bottom of every quote and invoice. Only what you fill in is shown.</p></header>
      <MoneyTabs on="settings" />
      {saved && <p role="status" className="notice">Saved.</p>}
      <form action={saveBusiness} className="stack">
        <div className="fields">
          <label>Business name<input name="name" maxLength={160} defaultValue={b?.name ?? ''} placeholder="Viyaan Software & AI Studio" /></label>
          <label>Phone<input name="phone" type="tel" maxLength={30} defaultValue={b?.phone ?? ''} /></label>
          <label>Email<input name="email" type="email" maxLength={200} defaultValue={b?.email ?? ''} /></label>
          <label>Tax or GST number (only if you have one)<input name="tax_id" maxLength={40} defaultValue={b?.tax_id ?? ''} /></label>
        </div>
        <label>Address<textarea name="address" rows={3} maxLength={500} defaultValue={b?.address ?? ''} /></label>
        <label>How to pay you<textarea name="pay_details" rows={4} maxLength={600} defaultValue={b?.pay_details ?? ''} placeholder="UPI ID, or bank name, account name, account number and IFSC" /></label>
        <label>Terms at the bottom<textarea name="terms" rows={3} maxLength={1000} defaultValue={b?.terms ?? ''} placeholder="e.g. Work starts after the advance. Final files are handed over after full payment." /></label>
        <p className="muted small">The payment details are printed on invoices you send out. Check them before you share a document.</p>
        <button className="btn dark">Save business details</button>
      </form>
    </main>
  );
}
