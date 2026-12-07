'use client';
import { useEffect, useRef, useState } from 'react';
import { advance, greeting, toEnquiry, type State } from '@/lib/chatflow';

// A short guided chat that does the same job as the enquiry form. No AI: fixed questions, checked answers.
// It saves through the same /api/enquiry route as the form, so the owner gets the same alert and admin record.
type Msg = { from: 'bot' | 'me'; text: string };

function Rich({ text }: { text: string }) {
  return <>{text.split(/\{site\}(\/privacy|\/terms)/).map((p, i) => (p === '/privacy' || p === '/terms') ? <a key={i} href={p} target="_blank" rel="noopener">{p === '/privacy' ? 'privacy policy' : 'terms'}</a> : <span key={i}>{p.replace(/\{site\}/g, '')}</span>)}</>;
}

export default function EnquiryChat() {
  const first = greeting();
  const [msgs, setMsgs] = useState<Msg[]>(first.say.map((t) => ({ from: 'bot', text: t })));
  const [opts, setOpts] = useState<string[] | undefined>(first.options);
  const [state, setState] = useState<State>(first.state);
  const [val, setVal] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [msgs]);

  async function submit(text: string) {
    if (busy || done || !text.trim()) return;
    setVal('');
    // Counts only that the chat was started or finished. Nothing the visitor types is sent here.
    if (state.step === 'biz') { try { navigator.sendBeacon('/api/track', JSON.stringify({ e: 'chat_start', p: location.pathname })); } catch { /* counting is optional */ } }
    const turn = advance(state, text);
    const shown = state.step === 'contact' ? text : text;
    setMsgs((m) => [...m, { from: 'me', text: shown }]);
    setBusy(true);
    let say = turn.say;
    if (turn.finished) {
      const d = turn.state.data;
      let ok = false;
      try {
        const r = await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...toEnquiry(d, 'the website chat'), consent: true, marketing: false, website: '' }) });
        ok = r.ok;
      } catch { /* shown below */ }
      if (!ok) { setBusy(false); setMsgs((m) => [...m, { from: 'bot', text: 'Sorry, that did not send. Please tap “I agree” again, or message us on WhatsApp at +91 73391 29828.' }]); setOpts(['I agree']); return; }
      setDone(true);
      try { navigator.sendBeacon('/api/track', JSON.stringify({ e: 'chat_done', p: location.pathname })); } catch { /* counting is optional */ }
    } else setState(turn.state);
    setMsgs((m) => [...m, ...say.map((t) => ({ from: 'bot' as const, text: t }))]);
    setOpts(turn.options);
    setBusy(false);
  }

  return (
    <div className="chat" aria-label="Chat enquiry">
      <div className="chat__log" role="log" aria-live="polite">
        {msgs.map((m, i) => <p key={i} className={m.from === 'me' ? 'chat__me' : 'chat__bot'}><Rich text={m.text} /></p>)}
        <div ref={end} />
      </div>
      {opts && !done && <div className="chat__opts">{opts.map((o) => <button key={o} type="button" onClick={() => submit(o)} disabled={busy}>{o}</button>)}</div>}
      {done && (
        <div className="chat__opts">
          <button type="button" onClick={() => { const g = greeting(); setMsgs(g.say.map((t) => ({ from: 'bot' as const, text: t }))); setOpts(g.options); setState(g.state); setVal(''); setDone(false); }}>Start a new chat</button>
        </div>
      )}
      {!done && (
        <form className="chat__in" onSubmit={(e) => { e.preventDefault(); void submit(val); }}>
          <input value={val} onChange={(e) => setVal(e.target.value)} maxLength={1200} placeholder="Type your answer" aria-label="Your answer" autoComplete="off" disabled={busy} />
          <button className="btn" type="submit" disabled={busy || !val.trim()}><span>Send</span></button>
        </form>
      )}
    </div>
  );
}
