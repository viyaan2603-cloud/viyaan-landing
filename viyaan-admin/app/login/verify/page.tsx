import { redirect } from 'next/navigation';
import Lockup from '@/components/Logo';
import { db } from '@/lib/supabase';
import VerifyForm from './VerifyForm';

export const metadata = { title: 'Enter your code' };
export const dynamic = 'force-dynamic';

// Step two of signing in. Needs the password step first; anyone else is sent back to the sign-in page.
export default async function Verify() {
  const supabase = await db();
  if (!supabase) redirect('/setup');
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/login');
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (!aal || aal.nextLevel !== 'aal2' || aal.currentLevel === 'aal2') redirect('/');
  return (
    <div className="login-split">
      <aside className="login-art" aria-hidden="true"><Lockup big /><p>One more step, <em>to keep it private.</em></p></aside>
      <main className="login-form">
        <span className="eyebrow">Private</span>
        <h1>Enter your code</h1>
        <p className="muted">Open your authenticator app and type the 6-digit code for Viyaan admin.</p>
        <VerifyForm />
      </main>
    </div>
  );
}
