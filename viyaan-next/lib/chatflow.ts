// The Viyaan enquiry guide. No AI: every question, explanation and answer below is written by us and checked by a person.
// It works like a first call with a client: it asks about the business, explains why it asks, answers common questions
// from the FAQ and Terms, and saves everything as one clear brief. It makes no promises it cannot keep.
// Used by the chat on the website and by the Telegram bot.
export type Data = {
  biz?: string; group?: string; need?: string; qa?: [string, string][]; i?: number;
  name?: string; phone?: string; email?: string; budget?: string;
};
export type Step = 'biz' | 'pain' | 'need' | 'q' | 'ask' | 'name' | 'contact' | 'consent' | 'done';
export type State = { step: Step; data: Data };
export type Turn = { say: string[]; options?: string[]; state: State; finished?: boolean };
type Q = { id: string; ask: string; why?: string; options?: string[] };

import { catalogMatch } from './businesses.ts';
// Every kind of business falls into one of these groups. The buttons show the first eight; anything typed is matched by keyword.
type Group = { keys: RegExp; pains: string[] };
export const GROUPS: Record<string, Group> = {
  'Turf or sports': { keys: /turf|sport|cricket|football|futsal|badminton|tennis|court|ground|arena|pickleball|swimming|skating|box cricket|stadium/i, pains: ['Double bookings and WhatsApp slot chaos', 'No-shows and late cancellations', 'Hard to fill off-peak hours', 'Cash collected with no clear record'] },
  'Clinic or health': { keys: /clinic|doctor|dental|dentist|hospital|physio|diagnos|lab|scan|ayush|ayurved|homeo|skin|eye|optical|pharmac|medical|vet|nursing|therap|counsel|psycholog|dietit|nutrition/i, pains: ['Phone calls for every appointment', 'Patients missing follow-ups', 'Records on paper are hard to find', 'No-shows waste doctor time'] },
  'Salon or beauty': { keys: /salon|spa|beauty|parlou?r|barber|makeup|mehendi|nail|tattoo|massage|grooming|unisex/i, pains: ['Walk-ins and appointments clash', 'Customers do not come back', 'Staff schedules and commissions', 'No-shows and last-minute cancellations'] },
  'Gym or fitness': { keys: /gym|fitness|yoga|zumba|dance|crossfit|martial|karate|aerobic|pilates|trainer|studio|sports club|boxing/i, pains: ['Memberships expire unnoticed', 'Tracking payments and dues', 'Members drop off after a few weeks', 'Class and trainer scheduling'] },
  'Restaurant or café': { keys: /restaurant|cafe|café|bakery|hotel.*food|food|catering|kitchen|tiffin|juice|tea|biryani|bar|sweet|ice cream|canteen|mess|snack|dhaba/i, pains: ['Orders come by call and WhatsApp', 'Table reservations are messy', 'Regular customers are not remembered', 'Menu and offers are hard to share online'] },
  'Coaching or school': { keys: /coach|school|tuition|college|academy|institute|class|training|course|learn|kinder|montessori|daycare|nursery|library|exam|neet|jee|music class|skill/i, pains: ['Fee tracking and reminders', 'Attendance and parent updates', 'Enquiries from parents get lost', 'Batches and timetable changes'] },
  'Shop or retail': { keys: /shop|store|retail|kirana|grocery|supermarket|boutique|cloth|textile|garment|jewel|electronic|mobile|furniture|hardware|stationery|gift|footwear|toy|fancy|medical store|flower|florist|showroom|dealer/i, pains: ['Stock does not match the records', 'Bills and GST take too long', 'Credit (udhaar) is hard to track', 'Customers do not come back'] },
  'Services or agency': { keys: /repair|service|plumb|electric|carpent|paint|clean|pest|ac |consult|agency|account|\bca\b|lawyer|advocate|architect|interior|design|freelanc|contractor|installation|security|laundry|printing|studio/i, pains: ['Enquiries do not turn into bookings', 'Quotes and follow-ups get forgotten', 'Scheduling visits and jobs', 'Collecting payments on time'] },
  'Property or real estate': { keys: /real estate|property|plot|flat|apartment|rental|broker|builder|construction|land|villa|pg |hostel/i, pains: ['Leads arrive from too many places', 'Site visits are hard to schedule', 'Follow-ups get dropped', 'Listings are hard to share and update'] },
  'Hotel or travel': { keys: /hotel|resort|homestay|lodge|travel|tour|taxi|cab|guest ?house|villa stay|tourism|trek|camp/i, pains: ['Too much commission to booking sites', 'Availability is hard to keep updated', 'Guest messages arrive everywhere', 'Few direct bookings'] },
  'Vehicle or workshop': { keys: /garage|workshop|car wash|auto|bike|vehicle|mechanic|driving school|tyre|showroom.*(car|bike)|rental car|spare parts|puncture/i, pains: ['Service reminders are forgotten', 'Job cards and estimates on paper', 'Appointments by phone', 'Customers go elsewhere next time'] },
  'Wholesale or manufacturing': { keys: /wholesale|manufactur|factory|trader|trading|supplier|distribut|mill|export|packag|industry|fabricat|workshop unit/i, pains: ['Orders arrive on calls and WhatsApp', 'Payments due are hard to chase', 'Stock and dispatch tracking', 'Quotes take too long'] },
  'Events or photography': { keys: /photograph|video|\bevent|wedding|planner|decorat|dj |sound system|anchor|invitation|album|studio.*(photo|video)|photo studio/i, pains: ['Enquiries do not turn into confirmed bookings', 'Quotes and advance payments are hard to track', 'Dates clash and the calendar is in WhatsApp', 'Photos or work are hard to show to new clients'] },
  'Farm or agriculture': { keys: /agri|farm|dairy|poultry|nursery plant|seed|fertili[sz]er|\bcrops?\b|fishery|aqua|cattle|organic produce|greenhouse|tractor/i, pains: ['Orders come by call and WhatsApp', 'Hard to reach buyers beyond the local market', 'Money owed by buyers is hard to track', 'Produce and stock records are on paper'] },
  'Transport or logistics': { keys: /transport|logistic|lorry|truck|packers|movers|cargo|courier|ambulance|fleet|tempo|auto rickshaw|school bus/i, pains: ['Bookings and trips are managed on calls', 'Drivers and vehicles are hard to schedule', 'Payments and trip records are scattered', 'Customers ask for status again and again'] },
  'Community or NGO': { keys: /\bngo\b|temple|church|mosque|trust|charity|foundation|association|society|community|club|donat|volunteer|orphan|old age|self.?help/i, pains: ['Members and volunteers are tracked on paper', 'Donations and receipts are hard to record', 'Event and programme updates reach few people', 'Few people know about our work'] },
  'Another business': { keys: /^$/, pains: ['Not enough customers find us', 'Enquiries get lost', 'Too much repetitive manual work', 'Records are scattered'] },
};
export const BIZ = ['Turf or sports', 'Clinic or health', 'Salon or beauty', 'Gym or fitness', 'Restaurant or café', 'Coaching or school', 'Shop or retail', 'Another business'];
// More specific groups are checked first, so “driving school” is a vehicle business and “travel agency” is travel.
const PRIORITY = ['Hotel or travel', 'Transport or logistics', 'Vehicle or workshop', 'Property or real estate', 'Events or photography', 'Farm or agriculture', 'Clinic or health', 'Turf or sports', 'Salon or beauty', 'Gym or fitness', 'Restaurant or café', 'Wholesale or manufacturing', 'Coaching or school', 'Shop or retail', 'Community or NGO', 'Services or agency'];
export function classifyBiz(text: string): string {
  const t = text.trim();
  if (GROUPS[t] && t !== 'Another business') return t;
  const named = catalogMatch(t);
  if (named) return named;
  for (const g of PRIORITY) if (GROUPS[g].keys.test(t)) return g;
  return 'Another business';
}
export const NEEDS = ['A website', 'Booking system', 'Business software', 'AI automation', 'Customer retention', 'A new app or product', 'Not sure yet'];
const NEED_FULL: Record<string, string> = {
  'A website': 'A website or digital marketing', 'Booking system': 'A booking or appointment system', 'Business software': 'Software for my business',
  'AI automation': 'AI or workflow automation', 'Customer retention': 'A customer retention system', 'A new app or product': 'A new product or app', 'Not sure yet': 'Not sure yet',
};
export const AGREE = 'I agree';
const DONE_ASK = 'No, that is all';
export const START: State = { step: 'biz', data: {} };

const TODAY: Q = { id: 'How it runs today', ask: 'How do you handle this today?', why: 'Knowing how it runs today helps us see what to keep and what to improve.', options: ['WhatsApp and calls', 'Notebook or Excel', 'Another software', 'Nothing yet'] };
// The words each kind of business actually uses, so a clinic is asked about patients and doctors, not "customers" and "courts".
const NOUN: Record<string, { who: string; one: string; units: string }> = {
  'Turf or sports': { who: 'players', one: 'player', units: 'courts or fields' },
  'Clinic or health': { who: 'patients', one: 'patient', units: 'doctors, rooms or chairs' },
  'Salon or beauty': { who: 'customers', one: 'customer', units: 'stylists or chairs' },
  'Gym or fitness': { who: 'members', one: 'member', units: 'trainers or classes' },
  'Restaurant or café': { who: 'guests', one: 'guest', units: 'tables or sections' },
  'Coaching or school': { who: 'students', one: 'student', units: 'teachers or batches' },
  'Shop or retail': { who: 'customers', one: 'customer', units: 'counters or staff' },
  'Services or agency': { who: 'clients', one: 'client', units: 'team members' },
  'Property or real estate': { who: 'buyers and tenants', one: 'buyer or tenant', units: 'agents or properties' },
  'Hotel or travel': { who: 'guests', one: 'guest', units: 'rooms or vehicles' },
  'Vehicle or workshop': { who: 'customers', one: 'customer', units: 'bays or mechanics' },
  'Wholesale or manufacturing': { who: 'buyers', one: 'buyer', units: 'lines or dispatch staff' },
  'Events or photography': { who: 'clients', one: 'client', units: 'photographers or teams' },
  'Farm or agriculture': { who: 'buyers', one: 'buyer', units: 'fields or batches' },
  'Transport or logistics': { who: 'customers', one: 'customer', units: 'vehicles or drivers' },
  'Community or NGO': { who: 'members', one: 'member', units: 'volunteers or programmes' },
  'Another business': { who: 'customers', one: 'customer', units: 'staff or rooms' },
};
const noun = (g?: string) => NOUN[g || ''] || NOUN['Another business'];
const sizeQ = (g?: string): Q => ({ id: 'Size', ask: `Roughly how many ${noun(g).who} do you serve in a week?`, why: 'This tells us how big the system needs to be. A rough number is fine.', options: ['Under 50', '50 to 200', 'More than 200'] });
const WHEN: Q = { id: 'Timing', ask: 'When would you like to have it ready?', why: 'We would rather plan a date honestly than promise one we cannot keep.', options: ['As soon as possible', 'In 1 to 2 months', 'Just exploring'] };

const bookWhat = (biz: string): Q => {
  const map: Record<string, string[]> = {
    'Turf or sports': ['Hourly slots on courts or fields', 'Slots with coaches', 'Both'],
    'Clinic or health': ['Appointments with one doctor', 'Appointments with several doctors', 'Tests and procedures too'],
    'Salon or beauty': ['Services with chosen staff', 'Services, any staff', 'Packages and memberships too'],
    'Gym or fitness': ['Classes with limited spots', 'Personal training sessions', 'Memberships and classes'],
    'Coaching or school': ['Classes in batches', 'One-to-one sessions', 'Demo classes and trials'],
    'Restaurant or café': ['Table reservations', 'Pre-orders', 'Party or event bookings'],
    'Hotel or travel': ['Room bookings', 'Tours or trips', 'Vehicles with drivers'],
    'Vehicle or workshop': ['Service appointments', 'Test drives or lessons', 'Pick-up and drop'],
    'Services or agency': ['Site visits or jobs', 'Event or shoot dates', 'Consultations'],
    'Property or real estate': ['Site visits', 'Rental bookings', 'Consultations'],
  };
  return { id: 'What customers book', ask: `What do your ${noun(biz).who} book?`, why: 'The booking rules are the heart of the system, so we start there.', options: map[biz] };
};

const BY_NEED: Record<string, (biz: string) => Q[]> = {
  'A website or digital marketing': () => [
    { id: 'Visitors should be able to', ask: 'When someone opens your website, what should they be able to do?', why: 'Each page should have one clear job, so we plan from what your visitor wants.', options: ['Call or WhatsApp you', 'See prices or the menu', 'Book or order', 'See photos and reviews'] },
    { id: 'Domain, logo, photos', ask: 'Do you already have a domain name, a logo and photos?', why: 'We would rather not delay you on small things, so we plan around what you already have.', options: ['Yes, all of them', 'Some of them', 'None yet'] },
    { id: 'Google Business Profile', ask: 'Is your business on Google Maps with a Business Profile?', why: 'For local customers this often matters as much as the website itself.', options: ['Yes', 'No', 'Not sure'] },
    TODAY,
  ],
  'A booking or appointment system': (biz) => [
    ...(bookWhat(biz).options ? [bookWhat(biz)] : [{ id: 'What customers book', ask: `What do your ${noun(biz).who} book? For example a slot, a table, a class or an appointment.`, why: 'The booking rules are the heart of the system, so we start there.' }]),
    { id: 'How many take bookings', ask: `How many ${noun(biz).units} take bookings?`, why: 'Each one has its own calendar, so the count matters.' },
    { id: 'Advance payment', ask: `Would you like ${noun(biz).who} to pay an advance online to hold a slot?`, why: 'An advance usually reduces no-shows. It is your choice.', options: ['Yes', 'No', 'Not sure'] },
    { id: 'Cancellation rule', ask: `What is your rule today if a ${noun(biz).one} cancels or does not come?`, why: 'We write your own rules into the system, so we need to hear them.' },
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
  'A customer retention system': (biz) => [
    { id: 'Customer records', ask: `Do you keep your ${noun(biz).who}’ phone numbers and visit history anywhere?`, why: 'Bringing customers back starts with knowing who they are.', options: ['In a system', 'In a notebook or phone', 'Not really'] },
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
    { id: 'A good result', ask: 'If this went well, what would be different in your business a few months from now?', why: 'Picturing the result helps us aim at the right thing.' },
    { id: 'Time sink', ask: 'What takes most of your time each day?', why: 'The answer often shows what to fix first.' },
    TODAY,
  ],
};

function questions(d: Data): Q[] {
  const list = (BY_NEED[d.need || ''] || BY_NEED['Not sure yet'])(d.group || '');
  return [...list, sizeQ(d.group), WHEN, { id: 'Budget', ask: 'Do you have a budget in mind? It is fine to skip. Prices depend on what you need, and every project gets a written quote before any work starts.', why: undefined, options: ['Under ₹25,000', '₹25,000 to ₹75,000', 'More than ₹75,000', 'Not sure yet'] }];
}

const FAQ: { keys: RegExp; say: string }[] = [
  { keys: /maintenance|support|after launch|after the launch|renew|amc|upkeep/i, say: 'The first year of maintenance is free. After that it is 25% of the project price per year. It covers fixes and keeping everything running, plus any changes listed in your agreement.' },
  { keys: /demo|preview|sample|prototype|trial/i, say: 'After we understand your idea, we prepare a demo (a prototype to look through) and a written quote. It is free and you decide afterwards. The demo stays ours until you hire and pay us, so it cannot be used or shown to another agency.' },
  { keys: /whatsapp|message cost|ai cost|usage|domain|hosting|database|server|bill|monthly/i, say: 'The domain, hosting, database, WhatsApp messages, payment gateway and any AI usage are paid by you directly to those providers, in your own accounts. WhatsApp and AI are billed monthly by use. These are not part of our fee, and we never hold your money for them.' },
  { keys: /\bown|ownership|source code|lock.?in|belong|my data/i, say: 'Your domain, hosting, database and accounts are in your own name from the start. The code, design and data become yours once the project is paid and the agreement is signed. We take no commission and there is no lock-in.' },
  { keys: /cancel|refund|stop|break|exit|terminate|leave/i, say: 'You can end the contract with 30 days’ notice in writing. For a paid maintenance year, we refund the full months left after the notice ends, and support stops from then. The first free year has nothing to refund, and the build price is not refunded once delivered. Everything in your name stays yours.' },
  { keys: /\btime\b|epo|eppo|how long|days|weeks|deadline|when|how fast|delivery/i, say: 'We cannot give a date without knowing the scope, and we would rather not promise one we might miss. The written quote includes dates, and you see a working demo every week so you know where it stands.' },
  { keys: /edit|change|update.*myself|myself|self/i, say: 'We are building a simple editor so you can make small, safe changes yourself, like a price or a photo. It is limited on purpose so a change cannot break your system. Until it is ready, changes are made by us under your maintenance.' },
  { keys: /technical|non.?tech|do not know|don't know|beginner|understand/i, say: 'That is completely fine. Tell us how your business works in your own words, and we explain every step in plain language.' },
  { keys: /price|evlo|evvalavu|vilai|cost|rate|charge|how much|fee|budget|cheap|afford/i, say: 'Every project is quoted in writing before any work starts, and the price depends on what you need. Each service page on our website shows a starting price. You decide after seeing the quote, and you owe nothing if you do not go ahead.' },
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
    say: ['Hello, and thank you for getting in touch. I am the Viyaan assistant. I cannot answer everything, but I will ask a few questions about your business so we understand what you need, and I will explain as we go. If you have a question at any point, just type it.', 'First, what kind of business do you run?'],
    options: BIZ, state: START,
  };
}

function ask(d: Data, i: number): Turn {
  const q = questions(d)[i];
  return { say: [q.why ? `${q.why} ${q.ask}` : q.ask], options: q.options, state: { step: 'q', data: { ...d, i } } };
}
const askAnything = (d: Data, lead: string, again = false): Turn => ({ say: [lead, again ? 'Anything else you would like to ask?' : 'Would you like to ask anything before we finish? Tap a topic or type your question.'], options: askOptions, state: { step: 'ask', data: d } });

// A visitor who types a question in the middle of the chat should get an answer, not have the question saved as an answer.
// Short replies that merely start with "do" or "what" (such as "do not know") are not treated as questions.
const QUESTION_START = /^(how|what|whats|what's|when|why|can|could|will|would|is|are|which|who|where|should|tell me|please tell|i want to know|i would like to know|do you|do i|do we|does it|does my|can you|can i|can we|will you|will it|is it|are there)\b/i;
export function looksLikeQuestion(text: string): boolean {
  const t = text.trim();
  if (t.length < 6 || t.length > 300) return false;
  if (/\b(evlo|evvalavu|eppadi|epo|eppo|vilai)\b/i.test(t)) return true;
  const words = t.split(/\s+/).length;
  if (/\?\s*$/.test(t)) return words >= 2;
  // "What we need is simple" is a statement about the business, not a question to us.
  if (/^(what|how|when|where|why|which) (we|i|our|my|they|the way)\b/i.test(t)) return false;
  return words >= 3 && QUESTION_START.test(t);
}
// Where the chat was waiting: shown again after a question is answered, so the visitor can carry on.
function currentPrompt(s: State): { say: string[]; options?: string[] } | null {
  const d = s.data;
  switch (s.step) {
    case 'biz': return { say: ['What kind of business do you run?'], options: BIZ };
    case 'pain': return { say: ['Which one is closest to your situation?'], options: [...GROUPS[d.group || 'Another business'].pains, 'Something else'] };
    case 'need': return { say: ['What would you like help with?'], options: needOptions((d.qa || []).find((x) => x[0] === 'Biggest problem')?.[1] ?? '') };
    case 'q': { const q = questions(d)[d.i ?? 0]; return q ? { say: [q.ask], options: q.options } : null; }
    case 'name': return { say: ['May I have your name?'] };
    case 'contact': return { say: ['What phone number (or email) can our team use to reach you?'] };
    default: return null;
  }
}

function consentTurn(d: Data): Turn {
  return {
    say: ['One last thing. We save these details only to reply to you and keep a record of our conversation. A free demo stays ours until you hire and pay us. You can ask us to delete your details at any time by email at viyaan2603@gmail.com. Please read our {site}/privacy and our {site}/terms first. Do you agree?'],
    options: [AGREE], state: { step: 'consent', data: d },
  };
}

// Things a real visitor types that are not an answer: greetings, "call me", "are you a bot", thanks, rude words, Tamil script, a bare phone number.
// They get a plain reply and the same question again, instead of being saved as a business, a problem or a name.
const HANDOFF = /\b(call me|phone me|ring me|contact me|whatsapp me|talk to (a |the |an )?(person|human|owner|someone|somebody|team|agent|staff)|speak (to|with) (a |the |an )?(person|human|owner|someone|somebody|team|agent|staff)|real person|live agent|human being|skip (this|the rest|all|questions)|just call)\b/i;
const GREET = /^(hi+|hello+|hey+|hai|helo|vanakkam|namaste|namaskar|good (morning|afternoon|evening|night)|hello sir|hi sir|hello madam|hi team)[ !.,]*$/i;
const BOTQ = /(are you|r u|you are) (a |an )?(bot|robot|human|real|ai|person|machine|chatgpt)|^who are you|^what are you|who am i (talking|chatting)/i;
const ACK = /^(ok+|okay|k|thanks?|thank you|thx|yes|yeah|yep|no|nope|hmm+|fine|sure|right|cool|nice|good|great|alright)[ !.]*$/i;
const RUDE = /(stupid|useless|idiot|fool|bloody|fuck|shit|bastard|nonsense|waste of|crap|dumb)/i;
const PRIVACY = /(delete (my|the) (data|details|number|info)|remove my (data|details|number)|stop (messaging|calling|texting|sending)|do not (call|contact|message)|don'?t (call|contact|message)|unsubscribe|^stop$)/i;
const BACK = /^(back|go back|undo|previous|change (my )?answer)[ !.]*$/i;
const TAMIL = /[\u0B80-\u0BFF]/;

function intent(s: State, d: Data, text: string): Turn | null {
  const step = s.step;
  if (!['biz', 'pain', 'need', 'q', 'ask', 'name', 'contact'].includes(step) || !text) return null;
  const stay = (lead: string, extra: string[] = []): Turn => {
    const p = currentPrompt(s) ?? (step === 'ask' ? { say: ['Would you like to ask anything else before we finish?'], options: askOptions } : null);
    return { say: [lead, ...(p?.say ?? [])], options: p?.options ?? undefined, state: { step, data: d }, ...(extra.length ? {} : {}) };
  };
  const next = (lead: string): Turn => {
    if (d.name && (d.phone || d.email)) return { ...consentTurn(d), say: [lead, ...consentTurn(d).say] };
    if (d.name) return { say: [lead, 'What phone number (or email) can our team use to reach you?'], state: { step: 'contact', data: d } };
    return { say: [lead, 'May I have your name?'], state: { step: 'name', data: d } };
  };
  // A contact detail typed too early is kept, so a lead is never lost.
  const bare = text.replace(/^(my (number|phone|mobile|email|mail)( id)? is|number|phone|mobile|email|call me (on|at)|it is|it's)[: ]+/i, '').trim();
  if (['biz', 'pain', 'need', 'ask'].includes(step) || (step === 'q' && validEmail(bare))) {
    if (validEmail(bare)) { d.email = bare.slice(0, 120); d.qa!.push(['Shared early', 'email']); return next('Thank you, I have noted your email.'); }
    if (validPhone(bare) && bare.replace(/\D/g, '').length >= 10 && !/[a-z]/i.test(bare)) { d.phone = bare.slice(0, 120); d.qa!.push(['Shared early', 'phone number']); return next('Thank you, I have noted your number.'); }
  }
  if (step === 'name' || step === 'contact') {
    if (HANDOFF.test(text)) return stay('Of course, our team will reach out to you.');
    if (RUDE.test(text)) return stay('I am sorry if this was not helpful. You can also message our team on WhatsApp at +91 73391 29828.');
    if (GREET.test(text) || BOTQ.test(text)) return stay(BOTQ.test(text) ? BOT_SAY : 'Hello again.');
    if (step === 'name' && (ACK.test(text) || !/[a-z஀-௿]/i.test(text))) return stay('Sorry, I need your name.');
    return null;
  }
  if (HANDOFF.test(text)) { d.qa!.push(['Asked for', 'a call from our team']); return next('Of course. Our team will reach out to you. I only need your details so they can.'); }
  if (PRIVACY.test(text)) return stay('Nothing is saved until you tap “I agree” at the very end. To delete details we already hold, or to stop messages, email viyaan2603@gmail.com and we will do it.');
  if (BOTQ.test(text)) return stay(BOT_SAY);
  if (/^how are you|^how r u|^how do you do/i.test(text)) return stay('I am well, thank you.');
  if (RUDE.test(text)) return stay('I am sorry this was not helpful. You can message our team directly on WhatsApp at +91 73391 29828, or type “call me” and leave your number.');
  if (BACK.test(text)) return stay('I cannot go back one step, but you can type “start over” to begin again.');
  if ((step === 'biz' || step === 'pain') && (!/[a-z0-9஀-௿]{2}/i.test(text) || /(asdf|qwer|zxcv|hjkl|^[^aeiou0-9 ஀-௿]{4,}$)/i.test(text))) return stay('Sorry, I did not catch that.');
  if (GREET.test(text)) return stay(step === 'biz' ? 'Hello! Nice to meet you.' : 'Hello again.');
  if ((step === 'biz' || step === 'pain' || step === 'ask') && ACK.test(text) && !(step === 'ask' && /^no/i.test(text))) return stay('No problem.');
  if ((step === 'biz' || step === 'need') && TAMIL.test(text)) return stay('Sorry, this chat understands English only. Please type in English, or type “call me” and our team will call you and talk in Tamil.');
  return null;
}
const BOT_SAY = 'I am the Viyaan assistant, an automated guide with fixed questions, not a person. Our team reads everything you share and replies personally.';

// The need that usually fits the problem the visitor chose, shown first so the suggestion is right.
const SUGGEST: [string, RegExp][] = [
  ['Customer retention', /expire|come back|drop off|missing follow|regular customers|remembered|go elsewhere|next time|reminders? (are|is) forgotten|not return/i],
  ['Booking system', /double book|appointment|slot|reservation|reserve|schedul|calendar|dates clash|timetable|cancel|no-?show|walk-?ins|site visits|trips are managed|off-peak|empty hours|availability/i],
  ['A website', /find us|direct bookings|beyond the local|show to new|share online|share and update|know about our work|reach few|listings|commission|few people know|offers are hard/i],
  ['Business software', /records|paper|stock|bills|gst|credit|udhaar|payments?|dues|fee|cash|dispatch|job cards|quotes|tracking|donations|attendance|commissions|scattered|owed/i],
  ['AI automation', /repetitive|orders (come|arrive)|calls and whatsapp|get lost|gets lost|status again|messages arrive|leads arrive|too many places|follow-?ups/i],
];
export function suggestNeed(pain: string): string | null {
  for (const [need, re] of SUGGEST) if (re.test(pain)) return need;
  return null;
}
const needOptions = (pain: string) => { const n = suggestNeed(pain); return n ? [n, ...NEEDS.filter((x) => x !== n)] : NEEDS; };

export function advance(s: State, raw: string): Turn {
  const input = String(raw ?? '');
  const d: Data = { ...s.data, qa: [...(s.data.qa || [])] };
  if (/^(\/(start|restart|cancel|reset)(@\w+)?(\s.*)?|(start|restart|cancel|reset|start over|begin again|new chat|start again))$/i.test(input.trim())) return greeting();
  const text = input.replace(/\r/g, '').replace(/\{site\}/g, '').trim();
  const early = intent(s, d, text);
  if (early) return early;
  if (looksLikeQuestion(text)) {
    const prompt = currentPrompt(s);
    const exact = prompt?.options?.some((o) => o.toLowerCase() === text.toLowerCase());
    if (prompt && !exact) {
      const hit = FAQ.find((f) => f.keys.test(text));
      if (hit) { d.qa!.push(['Asked, and answered by the guide', clean(text, 300)]); return { say: [hit.say, ...prompt.say], options: prompt.options, state: { step: s.step, data: d } }; }
      d.qa!.push(['Question asked', clean(text, 300)]);
      return { say: ['I am not sure about that one, so I have noted it down and our team will answer it for you.', ...prompt.say], options: prompt.options, state: { step: s.step, data: d } };
    }
  }
  switch (s.step) {
    case 'biz': {
      const typed = clean(text, 80);
      if (typed.toLowerCase() === 'another business') return { say: ['Please type your kind of business in a few words, for example photographer, hotel, garage or wholesale.'], state: s };
      if (typed.length < 3) return { say: ['Please pick one, or type your kind of business:'], options: BIZ, state: s };
      d.biz = typed; d.group = classifyBiz(typed);
      return { say: [`Thank you. Many businesses like yours tell us about a few common problems. Which one is closest to yours?`], options: [...GROUPS[d.group].pains, 'Something else'], state: { step: 'pain', data: d } };
    }
    case 'pain': {
      if (!text) return { say: ['A few words are enough.'], options: [...GROUPS[d.group || 'Another business'].pains, 'Something else'], state: s };
      d.qa!.push(['Biggest problem', clean(text, 300)]);
      const sug = suggestNeed(text);
      return { say: [sug ? `Thank you for sharing that. For this, “${sug}” usually helps most, so it is first below. What would you like help with?` : 'Thank you for sharing that. Now, what would you like help with?'], options: needOptions(text), state: { step: 'need', data: d } };
    }
    case 'need': {
      const hit = NEEDS.find((n) => n.toLowerCase() === text.toLowerCase());
      if (!hit) return { say: ['Please pick one of these, or choose “Not sure yet”:'], options: currentPrompt(s)!.options, state: s };
      d.need = NEED_FULL[hit];
      const intro: Record<string, string> = {
        'A website or digital marketing': 'A website that brings customers is about making the next step obvious: call, book or order.',
        'A booking or appointment system': 'A booking system shows only the free slots, and a slot can be sold only once.',
        'Software for my business': 'Business software puts enquiries, customers and bills in one place, built around how your team works.',
        'AI or workflow automation': 'Automation takes over repeat work, with a person in charge of anything important.',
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
      if (hit) { d.qa!.push([topic ? 'Asked about' : 'Asked, and answered by the guide', clean(topic ? text : text, 300)]); return askAnything(d, hit.say, true); }
      d.qa!.push(['Question asked', clean(text, 300)]);
      return askAnything(d, 'I am not sure about that one, so I have noted it down and our team will answer it for you.', true);
    }
    case 'name': {
      const n = clean(text, 80);
      if (n.length < 2) return { say: ['Please tell me your name.'], state: s };
      d.name = n;
      if (d.phone || d.email) return consentTurn(d);
      return { say: [`Nice to meet you, ${n}. What phone number (or email) can our team use to reach you?`], state: { step: 'contact', data: d } };
    }
    case 'contact': {
      const v = clean(text, 120);
      if (validEmail(v)) d.email = v;
      else if (validPhone(v)) d.phone = v;
      else return { say: ['That does not look right. Please send a 10-digit phone number (or start with + and the country code), or an email address.'], state: s };
      return consentTurn(d);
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
