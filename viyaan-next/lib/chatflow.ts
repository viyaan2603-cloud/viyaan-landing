// The scripted enquiry chat. No AI: a short fixed list of questions, used by the chat on the site and by the Telegram bot.
// Each answer is checked, so a bad phone number or empty answer is asked again instead of being saved.
export type Data = { need?: string; message?: string; name?: string; phone?: string; email?: string };
export type Step = 'need' | 'message' | 'name' | 'contact' | 'consent' | 'done';
export type State = { step: Step; data: Data };
export type Turn = { say: string[]; options?: string[]; state: State; finished?: boolean };

export const NEEDS = ['A website', 'Booking system', 'Business software', 'AI automation', 'Customer retention', 'Not sure yet'];
const NEED_FULL: Record<string, string> = {
  'A website': 'A website or digital marketing', 'Booking system': 'A booking or appointment system',
  'Business software': 'Software for my business', 'AI automation': 'AI or workflow automation',
  'Customer retention': 'A customer retention system', 'Not sure yet': 'Not sure yet',
};
export const AGREE = 'I agree';
export const START: State = { step: 'need', data: {} };

const clean = (v: string, max: number) => v.replace(/\s+/g, ' ').trim().slice(0, max);
export const validPhone = (raw: string) => {
  const v = raw.trim(); const d = v.replace(/\D/g, '');
  return /^[6-9]\d{9}$/.test(d) || /^(91|0)[6-9]\d{9}$/.test(d) || (v.startsWith('+') && d.length >= 8 && d.length <= 15);
};
export const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export function greeting(): Turn {
  return { say: ['Hi, I’m the Viyaan assistant. I’ll take a few details so Navin can reply with a free demo and a written quote within 7 days. It takes about a minute.', 'What do you need?'], options: NEEDS, state: START };
}

export function advance(s: State, raw: string): Turn {
  const input = String(raw ?? '');
  const d = { ...s.data };
  if (/^\/?(start|restart|cancel)$/i.test(input.trim())) return greeting();
  switch (s.step) {
    case 'need': {
      const hit = NEEDS.find((n) => n.toLowerCase() === input.trim().toLowerCase());
      if (!hit) return { say: ['Please pick one of these:'], options: NEEDS, state: s };
      d.need = NEED_FULL[hit];
      return { say: ['Tell me about your business and the problem you want solved. A few lines is enough.'], state: { step: 'message', data: d } };
    }
    case 'message': {
      const m = input.replace(/\r/g, '').trim().slice(0, 1200);
      if (m.length < 5) return { say: ['Could you add a few more words about your business?'], state: s };
      d.message = m;
      return { say: ['Thanks. What is your name?'], state: { step: 'name', data: d } };
    }
    case 'name': {
      const n = clean(input, 80);
      if (n.length < 2) return { say: ['Please tell me your name.'], state: s };
      d.name = n;
      return { say: [`Nice to meet you, ${n}. What phone number (or email) should Navin reply on?`], state: { step: 'contact', data: d } };
    }
    case 'contact': {
      const v = clean(input, 120);
      if (validEmail(v)) d.email = v;
      else if (validPhone(v)) d.phone = v;
      else return { say: ['That doesn’t look right. Please send a 10-digit phone number (or start with + and the country code), or an email address.'], state: s };
      return {
        say: ['Last step. We save these details to reply to you and keep a record, and we use them for nothing else. A free demo stays ours until you hire and pay us. Privacy policy: {site}/privacy and terms: {site}/terms. Do you agree?'],
        options: [AGREE], state: { step: 'consent', data: d },
      };
    }
    case 'consent': {
      if (input.trim().toLowerCase() !== AGREE.toLowerCase()) return { say: ['We can only save your details if you agree. Tap “I agree” to continue, or ignore this chat and nothing is saved.'], options: [AGREE], state: s };
      return { say: ['Thank you. Your enquiry reached us. Navin will reply within 7 days, usually sooner, with your free demo and a quote.'], state: { step: 'done', data: d }, finished: true };
    }
    default:
      return greeting();
  }
}
