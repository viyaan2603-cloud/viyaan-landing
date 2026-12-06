export const metadata = { title: 'Not connected yet' };

export default function Setup() {
  return (
    <main className="plain">
      <h1>Not connected yet</h1>
      <p>This app needs its database. Add the two Supabase values to <code>.env.local</code>, then restart:</p>
      <pre>NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=</pre>
      <p>The steps are in the README.</p>
    </main>
  );
}
