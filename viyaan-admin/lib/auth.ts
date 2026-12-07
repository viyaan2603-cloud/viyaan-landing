import { redirect } from 'next/navigation';
import { db } from './supabase';

// Every admin page and every admin action calls this first. Never trust the browser.
export async function requireAdmin() {
  const supabase = await db();
  if (!supabase) redirect('/setup');
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/login');
  const { data: row } = await supabase.from('admins').select('user_id').eq('user_id', data.user.id).maybeSingle();
  if (!row) redirect('/login?e=not-admin');
  // Two-step sign-in: once an authenticator app is set up (Security page), a password alone is not enough.
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') redirect('/login/verify');
  return { supabase, user: data.user };
}

export async function audit(supabase: NonNullable<Awaited<ReturnType<typeof db>>>, userId: string, action: string, entity: string, entityId?: string) {
  await supabase.from('audit_log').insert({ user_id: userId, action, entity, entity_id: entityId ?? null });
}
