'use client';

import { useActionState } from 'react';
import { login } from '../actions';

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, null as { error: string } | null);
  return (
    <form action={action} className="stack">
      <label>Email<input name="email" type="email" autoComplete="username" required maxLength={200} /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      {state?.error && <p role="alert" className="err">{state.error}</p>}
      <button className="btn dark" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}
