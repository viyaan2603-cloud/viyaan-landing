import { removeMfa } from '@/app/actions';
import { requireAdmin } from '@/lib/auth';
import SetupForm from './SetupForm';

export const metadata = { title: 'Security' };
export const dynamic = 'force-dynamic';

export default async function Security({ searchParams }: { searchParams: Promise<{ setup?: string; on?: string; off?: string }> }) {
  const { supabase } = await requireAdmin();
  const q = await searchParams;
  const { data: fl } = await supabase.auth.mfa.listFactors();
  const active = fl?.totp?.[0];
  let enroll: { id: string; qr: string; secret: string } | null = null;
  let problem = '';
  if (!active && q.setup === '1') {
    // Clear any half-finished setup first, so scanning a new code never leaves stray entries behind.
    for (const f of fl?.all ?? []) if (f.status !== 'verified') await supabase.auth.mfa.unenroll({ factorId: f.id });
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Authenticator ' + Date.now(), issuer: 'Viyaan admin' });
    if (data && data.type === 'totp') enroll = { id: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
    else problem = error?.message || 'Two-step sign-in could not be started.';
  }
  return (
    <main>
      <header className="pagehead"><span className="eyebrow">Viyaan</span><h1>Security</h1><p className="muted">Your admin holds client details and money records. Two-step sign-in keeps it safe even if your password leaks.</p></header>
      {q.on === '1' && <p role="status" className="ok">Two-step sign-in is on. Next time you sign in, you will be asked for a code.</p>}
      {q.off === '1' && <p role="status" className="muted">Two-step sign-in is off.</p>}
      <h2>Two-step sign-in</h2>
      {active ? (
        <>
          <p><span className="pill s-won">On</span> You sign in with your password and a 6-digit code from your authenticator app.</p>
          <form action={removeMfa}><input type="hidden" name="factor_id" value={active.id} /><button className="link danger">Turn off two-step sign-in</button></form>
          <p className="muted small">Lost your phone? In your Supabase dashboard open Authentication, then Users, choose your account and remove the authenticator factor. You can then sign in with your password and set it up again.</p>
        </>
      ) : enroll ? (
        <>
          <ol className="steps2">
            <li>Install an authenticator app on your phone (Google Authenticator, Microsoft Authenticator or similar).</li>
            <li>In the app, add an account and scan this code.</li>
            <li>Type the 6-digit code the app shows, and press Turn on.</li>
          </ol>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={enroll.qr} alt="QR code to scan with your authenticator app" width={200} height={200} style={{ background: '#fff', padding: 8, borderRadius: 12 }} />
          <p className="muted small">Cannot scan? Type this key into the app instead: <code>{enroll.secret}</code></p>
          <SetupForm factorId={enroll.id} />
        </>
      ) : (
        <>
          <p><span className="pill s-lost">Off</span> Only your password protects the admin. We recommend turning this on.</p>
          {problem && <p role="alert" className="err">{problem}</p>}
          <a className="btn dark" href="/security?setup=1">Set up two-step sign-in</a>
        </>
      )}
    </main>
  );
}
