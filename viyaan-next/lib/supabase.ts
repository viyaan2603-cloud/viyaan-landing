import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Supabase is prepared but not used yet: the site stores nothing today (forms open WhatsApp or email).
// When a database is added, create the client here and import it where needed. Keep any secret (service role) key
// on the server only: never put it in a NEXT_PUBLIC_ variable or in a component that runs in the browser.
let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.');
  return (client ??= createClient(url, key));
}
