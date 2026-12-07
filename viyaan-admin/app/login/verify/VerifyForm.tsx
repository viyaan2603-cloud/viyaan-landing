'use client';

import { useActionState } from 'react';
import { logout, verifyLoginCode } from '../../actions';

export default function VerifyForm() {
  const [state, action, pending] = useActionState(verifyLoginCode, null as { error: string } | null);
  return (
    <>
      <form action={action} className="stack">
        <label>6-digit code<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required autoFocus /></label>
        {state?.error && <p role="alert" className="err">{state.error}</p>}
        <button className="btn dark" disabled={pending}>{pending ? 'Checking…' : 'Continue'}</button>
      </form>
      <form action={logout}><button className="link">Use a different account</button></form>
    </>
  );
}
