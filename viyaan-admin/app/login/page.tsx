import { redirect } from 'next/navigation';
import { configured } from '@/lib/supabase';
import LoginForm from './LoginForm';

export const metadata = { title: 'Sign in' };
export const dynamic = 'force-dynamic';

export default async function Login({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  if (!configured()) redirect('/setup');
  const { e } = await searchParams;
  return (
    <main className="plain login">
      <h1>Viyaan admin</h1>
      <p className="muted">Private. Sign in with your owner account.</p>
      {e === 'not-admin' && <p role="alert" className="err">This account is not an owner of this app.</p>}
      <LoginForm />
    </main>
  );
}
