import { redirect } from 'next/navigation';
import { configured } from '@/lib/supabase';
import Lockup from '@/components/Logo';
import LoginForm from './LoginForm';

export const metadata = { title: 'Sign in' };
export const dynamic = 'force-dynamic';

export default async function Login({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  if (!configured()) redirect('/setup');
  const { e } = await searchParams;
  return (
    <div className="login-split">
      <aside className="login-art" aria-hidden="true">
        <Lockup big />
        <p>Every enquiry, <em>handled with care.</em></p>
      </aside>
      <main className="login-form">
        <span className="eyebrow">Private</span>
        <h1>Welcome back</h1>
        <p className="muted">Sign in with your owner account.</p>
        {e === 'not-admin' && <p role="alert" className="err">This account is not an owner of this app.</p>}
        <LoginForm />
      </main>
    </div>
  );
}
