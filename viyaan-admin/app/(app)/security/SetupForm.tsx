'use client';

import { useActionState } from 'react';
import { confirmMfa } from '@/app/actions';

export default function SetupForm({ factorId }: { factorId: string }) {
  const [state, action, pending] = useActionState(confirmMfa, null as { error: string } | null);
  return (
    <form action={action} className="stack" style={{ maxWidth: 320 }}>
      <input type="hidden" name="factor_id" value={factorId} />
      <label>6-digit code<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required /></label>
      {state?.error && <p role="alert" className="err">{state.error}</p>}
      <button className="btn dark" disabled={pending}>{pending ? 'Checking…' : 'Turn on'}</button>
    </form>
  );
}
