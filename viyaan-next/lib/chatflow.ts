// The Viyaan enquiry guide. No AI: every question, explanation and answer below is written by us and checked by a person.
// It works like a first call with a client: it asks about the business, explains why it asks, answers common questions
// from the FAQ and Terms, and saves everything as one clear brief. It makes no promises it cannot keep.
// Used by the chat on the website and by the Telegram bot.
export type Data = {
  biz?: string; need?: string; qa?: [string, string][]; i?: number;
  name?: string; phone?: string; email?: string; budget?: string;
};
export type Step = 'biz' | 'need' | 'q' | 'ask' | 'name' | 'contact' | 'consent' | 'done';
export type State = { step: Step; data: Data };
export type Turn = { say: string[]; options?: string[]; state: State; finished?: boolean };
type Q = { id: string; ask: string; why?: string; options?: string[] };

export const BIZ = ['Turf or sports ground', 'Clinic or doctor', 'Salon or spa', 'Gym or fitness', 'Restaurant or café', 'Coaching or school', 'Shop or retail', 'Another business'];
export const NEEDS = ['A website', 'Booking system', 'Business software', 'AI automation', 'Customer retention', 'A new app or product', 'Not sure yet'];
const NEED_FULL: Record<string, string> = {
  'A website': 'A website or digital marketing', 'Booking system': 'A booking or appointment system', 'Business software': 'Software for my business',
  'AI automation': 'AI or workflow automation', 'Customer retention': 'A customer retention system', 'A new app or product': 'A new product or app', 'Not sure yet': 'Not sure yet',
};
export const AGREE = 'I agree';
const DONE_ASK = 'No, that is all';
export const START: State = { step: 'biz', data: {} };

const TODAY: Q = { id: 'How it runs today', ask: 'How do you handle this today?', why: 'Knowing how it runs today helps us see what to keep and what to improve.', options: ['WhatsApp and calls', 'Notebook or Excel', 'Another software', 'Nothing yet'] };
const SIZE: Q = { id: 'Size', ask: 'Roughly how many customers or bookings do you handle in a week?', why: 'This tells us how big the system needs to be. A rough number is fine.', options: ['Under 50', '50 to 200', 'More than 200'] };
const WHEN: Q = { id: 'Timing', ask: 'When would you like to have it ready?', why: 'We would rather plan a date honestly than promise one we cannot keep.', options: ['As soon as possible', 'In 1 to 2 months', 'Just exploring'] };

const bookWhat = (biz: string): Q => {
  const map: Record<string, string[]> = {
    'Turf or sports ground': ['Hourly slots on courts or fields', 'Slots with coaches', 'Both'],
    'Clinic or doctor': ['Appointments with one doctor', 'Appointments with several doctors', 'Tests and procedures too'],
    'Salon or spa': ['Services with chosen staff', 'Services, any staff', 'Packages and memberships too'],
    'Gym or fitness': ['Classes with limited spots', 'Personal training sessions', 'Memberships and classes'],
  };
  return { id: 'What customers book', ask: 'What do your customers book?', why: 'The booking rules are the heart of the system, so we start there.', options: map[biz] };
};

const BY_NEED: Record<string, (biz: string) => Q[]> = {
  'A website or digital marketing': () => [
    { id: 'Visitors should be able to', ask: 'When someone opens your website, what should they be able to do?', why: 'Each page should have one clear job, so we plan from what your visitor wants.', options: ['Call or WhatsApp you', 'See prices or the menu', 'Book or order', 'See photos and reviews'] },
    { id: 'Domain, logo, photos', ask: 'Do you already have a domain name, a logo and photos?', why: 'We would rather not delay you on small things, so we plan around what you already have.', options: ['Yes, all of them', 'Some of them', 'None yet'] },
    { id: 'Google Business Profile', ask: 'Is your business on Google Maps with a Business Profile?', why: 'For local customers this often matters as much as the website itself.', options: ['Yes', 'No', 'Not sure'] },
    TODAY,
  ],
  'A booking or appointment system': (biz) => [
    ...(['Turf or sports ground', 'Clinic or doctor', 'Salon or spa', 'Gym or fitness'].includes(biz) ? [bookWhat(biz)] : [{ id: 'What customers book', ask: 'What do your customers book? For example a slot, a table, a class or an appointment.', why: 'The booking rules are the heart of the system, so we start there.' }]),
    { id: 'Number of courts, rooms or staff', ask: 'How many courts, rooms, tables or staff members take bookings?', why: 'Each one has its own calendar, so the count matters.' },
    { id: 'Advance payment', ask: 'Would you like customers to pay an advance online to hold a slot?', why: 'An advance usually reduces no-shows. It is your choice.', options: ['Yes', 'No', 'Not sure'] },
    { id: 'Cancellation rule', ask: 'What is your rule today if a customer cancels or does not come?', why: 'We write your own rules into the system, so we need to hear them.' },
    TODAY,
  ],
  'Software for my business': () => [
    { id: 'What you track', ask: 'What do you keep track of today? For example enquiries, customers, bills, stock, staff, fees.', why: 'We start from the records your business already keeps.' },
    { id: 'Biggest daily problem', ask: 'What goes wrong or takes the most time in a normal day?', why: 'We build around the problem, not around a list of features.' },
    { id: 'Team size', ask: 'How many people on your team would use it?', why: 'Different people usually need to see different things.', options: ['Just me', '2 to 5', '6 to 15', 'More than 15'] },
    { id: 'GST bills', ask: 'Do you need bills or invoices with GST?', why: 'Billing rules change what we build, so we ask early.', options: ['Yes', 'No', 'Not sure'] },
    TODAY,
  ],
  'AI or workflow automation': () => [
    { id: 'Repeat work', ask: 'Which repeat work takes most of your time?', why: 'Automation suits tasks you do the same way every time.', options: ['Answering the same questions', 'Following up with enquiries', 'Reminders and payments', 'Reports and records', 'Something else'] },
    { id: 'Where customers message', ask: 'Where do your customers usually message you?', why: 'We would work where your customers already are.', options: ['WhatsApp', 'Instagram', 'Phone calls', 'Website'] },
    { id: 'Who answers today', ask: 'Who handles those messages today, and how many a day roughly?', why: 'This helps us judge what is worth automating.' },
    { id: 'Costs understood', ask: 'To be open with you: messaging and AI usage are paid by you directly to the providers, in your own accounts, and we take no commission. Is that fine with you?', why: 'We prefer you hear this now rather than later.', options: ['Yes, that is fine', 'I would like to know more'] },
  ],
  'A customer retention system': () => [
    { id: 'Customer records', ask: 'Do you keep your customers’ phone numbers and visit history anywhere?', why: 'Bringing customers back starts with knowing who they are.', options: ['In a system', 'In a notebook or phone', 'Not really'] },
    { id: 'Bring back', ask: 'Who would you most like to bring back? For example lapsed customers, birthdays, repeat purchases.', why: 'We would focus on the one that matters most to your business first.' },
    { id: 'Return rhythm', ask: 'How often does a good customer normally come back?', why: 'This tells us when a reminder should go out.', options: ['Every week', 'Every month', 'A few times a year', 'Not sure'] },
    TODAY,
  ],
  'A new product or app': () => [
    { id: 'Idea', ask: 'In a few lines, what is the idea and who is it for?', why: 'We would rather understand the idea fully before suggesting anything.' },
    { id: 'Platform', ask: 'Should it work on phones, on a website, or both?', why: 'This changes how we build it.', options: ['Phone app', 'Website', 'Both', 'Not sure'] },
    { id: 'Similar things', ask: 'Have you seen anything similar? What would yours do differently?', why: 'It helps us understand what you expect.' },
  ],
  'Not sure yet': () => [
    { id: 'Biggest problem', ask: 'What is the biggest problem in your business right now?', why: 'That is fine. Many people start without knowing the answer. We can work it out from the problem.' },
    { id: 'Time sink', ask: 'What takes most of your time each day?', why: 'The answer often shows what to fix first.' },
    TODAY,
  ],
};

function questions(d: Data): Q[] {
  const list = (BY_NEED[d.need || ''] || BY_NEED['Not sure yet'])(d.biz || '');
  return [...list, SIZE, WHEN, { id: 'Budget', ask: 'Do you have a budget in mind? It is fine to skip. Prices depend on what you need, and every project gets a written quote before any work starts.', why: undefined, options: ['Under ₹25,000', '₹25,000 to ₹75,000', 'More than ₹75,000', 'Not sure yet'] }];
}

const FAQ: { keys: RegExp; say: string }[] = [
  { keys: /price|cost|rate|charge|how much|fee|budget|cheap|afford/i, say: 'Every project is quoted in writing before any work starts, and the price depends on what you need. Each service page on our website shows a starting price. You decide after seeing the quote, and you owe nothing if you do not go ahead.' },
  { keys: /demo|preview|sample|prototype|free|trial/i, say: 'After we understand your idea, we prepare a demo (a prototype to look through) and a written quote. It is free and you decide afterwards. The demo stays ours until you hire and pay us, so it cannot be used or shown to another agency.' },
  { keys: /maintenance|support|after launch|after the launch|renew|amc|upkeep/i, say: 'The first year of maintenance is free. After that it is 25% of the project price per year. It covers fixes and keeping everything running, plus any changes listed in your agreement.' },
  { keys: /own|ownership|code|source|lock|belong|my data|data/i, say: 'Your domain, hosting, database and accounts are in your own name from the start. The code, design and data become yours once the project is paid and the agreement is signed. We take no commission and there is no lock-in.' },
  { keys: /whatsapp|message cost|ai cost|usage|domain|hosting|database|server|bill|monthly/i, say: 'The domain, hosting, database, WhatsApp messages, payment gateway and any AI usage are paid by you directly to those providers, in your own accounts. WhatsApp and AI are billed monthly by use. These are not part of our fee, and we never hold your money for them.' },
  { keys: /cancel|refund|stop|break|exit|terminate|leave/i, say: 'You can end the contract with 30 days’ notice in writing. For a paid maintenance year, we refund the full months left after the notice ends, and support stops from then. The first free year has nothing to refund, and the build price is not refunded once delivered. Everything in your name stays yours.' },
  { keys: /time|long|days|weeks|deadline|when|how fast|delivery/i, say: 'We cannot give a date without knowing the scope, and we would rather not promise one we might miss. The written quote includes dates, and you see a working demo every week so you always know where it stands.' },
  { keys: /edit|change|update.*myself|myself|self/i, say: 'We are building a simple editor so you can make small, safe changes yourself, like a price or a photo. It is limited on purpose so a change cannot break your system. Until it is ready, changes are made by us under your maintenance.' },
  { keys: /technical|non.?tech|do not know|don't know|beginner|understand/i, say: 'That is completely fine. Tell us how your business works in your own words, and we explain every step in plain language.' },
];
const TOPICS: [string, RegExp][] = [['Price', /price/], ['Free demo', /demo/], ['Maintenance', /maintenance/], ['Who owns it', /own/], ['WhatsApp and AI costs', /whatsapp/], ['Cancelling', /cancel/]];
const askOptions = [...TOPICS.map((t) => t[0]), DONE_ASK];
const TOPIC_KEY: Record<string, string> = { Price: 'price', 'Free demo': 'demo', Maintenance: 'maintenance', 'Who owns it': 'ownership', 'WhatsApp and AI costs': 'whatsapp', Cancelling: 'cancel' };

const clean = (v: string, max: number) => v.replace(/\s+/g, ' ').trim().slice(0, max);
export const validPhone = (raw: string) => {
  const v = raw.trim(); const d = v.replace(/\D/g, '');
  return /^[6-9]\d{9}$/.test(d) || /^(91|0)[6-9]\d{9}$/.test(d) || (v.startsWith('+') && d.length >= 8 && d.length <= 15);
};
export const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export function greeting(): Turn {
  return {
    say: ['Hello, and thank you for getting in touch. I am the Viyaan assistant. I cannot answer everything, but I will ask a few questions about your business so we understand what you need, and I will explain as we go.', 'First, what kind of business do you run?'],
    options: BIZ, state: START,
  };
}

function ask(d: Data, i: number): Turn {
  const q = questions(d)[i];
  return { say: [q.why ? `${q.why}` : '', q.ask].filter(Boolean), options: q.options, state: { step: 'q', data: { ...d, i } } };
}
const askAnything = (d: Data, lead: string, again = false): Turn => ({ say: [lead, again ? 'Anything else you would like to ask?' : 'Would you like to ask anything before we finish? Tap a topic or type your question.'], options: askOptions, state: { step: 'ask', data: d } });

export function advance(s: State, raw: string): Turn {
  const input = String(raw ?? '');
  const d: Data = { ...s.data, qa: [...(s.data.qa || [])] };
  if (/^\/?(start|restart|cancel)$/i.test(input.trim())) return greeting();
  const text = input.replace(/\r/g, '').trim();
  switch (s.step) {
    case 'biz': {
      const hit = BIZ.find((n) => n.toLowerCase() === text.toLowerCase());
      const typed = clean(text, 80);
      if (!hit && typed.length < 3) return { say: ['Please pick one, or type your kind of business:'], options: BIZ, state: s };
      d.biz = hit || typed;
      return { say: [`Thank you. ${hit ? '' : 'Noted, ' + typed + '. '}Now, what would you like help with?`], options: NEEDS, state: { step: 'need', data: d } };
    }
    case 'need': {
      const hit = NEEDS.find((n) => n.toLowerCase() === text.toLowerCase());
      if (!hit) return { say: ['Please pick one of these, or choose “Not sure yet”:'], options: NEEDS, state: s };
      d.need = NEED_FULL[hit];
      const intro: Record<string, string> = {
        'A website or digital marketing': 'A website that brings customers is about making the next step obvious: call, book or order.',
        'A booking or appointment system': 'A booking system shows only the free slots, and a slot can be sold only once.',
        'Software for my business': 'Business software puts enquiries, customers and bills in one place, built around how your team works.',
        'AI or workflow automation': 'Automation takes over repeat work, with a person always in charge of anything important.',
        'A customer retention system': 'Retention is about reminding good customers to come back at the right time.',
        'A new product or app': 'A new product starts with a clear picture of who uses it and why.',
        'Not sure yet': 'That is perfectly fine. We can work it out together from your problem.',
      };
      d.i = 0;
      const first = ask(d, 0);
      return { ...first, say: [intro[d.need], ...first.say] };
    }
    case 'q': {
      const qs = questions(d);
      const i = d.i ?? 0;
      if (!text) return { say: ['Could you type a short answer? A few words is enough.'], options: qs[i].options, state: s };
      const answer = clean(text, 300);
      if (qs[i].id === 'Budget') d.budget = answer.slice(0, 60);
      d.qa!.push([qs[i].id, answer]);
      if (i + 1 < qs.length) return ask(d, i + 1);
      return askAnything(d, 'Thank you, that helps us understand your business.');
    }
    case 'ask': {
      if (text.toLowerCase() === DONE_ASK.toLowerCase() || /^(no|nothing|nope|that'?s all|that is all|done)\b/i.test(text)) {
        return { say: ['Thank you. May I have your name?'], state: { step: 'name', data: d } };
      }
      const topic = TOPIC_KEY[text];
      const hit = FAQ.find((f) => (topic ? f.keys.test(topic) : f.keys.test(text)));
      if (hit) return askAnything(d, hit.say, true);
      d.qa!.push(['Question asked', clean(text, 300)]);
      return askAnything(d, 'I am not sure about that one, so I have noted it down and our team will answer it for you.', true);
    }
    case 'name': {
      const n = clean(text, 80);
      if (n.length < 2) return { say: ['Please tell me your name.'], state: s };
      d.name = n;
      return { say: [`Nice to meet you, ${n}. What phone number (or email) can our team use to reach you?`], state: { step: 'contact', data: d } };
    }
    case 'contact': {
      const v = clean(text, 120);
      if (validEmail(v)) d.email = v;
      else if (validPhone(v)) d.phone = v;
      else return { say: ['That does not look right. Please send a 10-digit phone number (or start with + and the country code), or an email address.'], state: s };
      return {
        say: ['One last thing. We save these details only to reply to you and keep a record of our conversation. A free demo stays ours until you hire and pay us. Privacy policy: {site}/privacy and terms: {site}/terms. Do you agree?'],
        options: [AGREE], state: { step: 'consent', data: d },
      };
    }
    case 'consent': {
      if (text.toLowerCase() !== AGREE.toLowerCase()) return { say: ['We can save your details only if you agree. Tap “I agree” to continue, or leave this chat and nothing is saved.'], options: [AGREE], state: s };
      return { say: ['Thank you for your time. Our team will reach out to you.'], state: { step: 'done', data: d }, finished: true };
    }
    default:
      return greeting();
  }
}

// The saved enquiry: the short fields the admin app already has, and one readable brief with every answer.
export function toEnquiry(d: Data, channel: string) {
  const lines = [`Business: ${d.biz || 'not said'}`, `Looking for: ${d.need || 'not said'}`, '', ...(d.qa || []).map(([q, a]) => `${q}: ${a}`), '', `(Sent through ${channel})`];
  return { name: d.name || '', phone: d.phone || '', email: d.email || '', need: d.need || '', budget: d.budget || '', message: lines.join('\n').slice(0, 3900) };
}
