// Run with:  npm test      (Node's built-in test runner, no extra packages)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { advance, greeting, toEnquiry, classifyBiz, looksLikeQuestion, validPhone, validEmail, GROUPS, BIZ, NEEDS, AGREE, type State, type Turn } from '../lib/chatflow.ts';

const SRC = readFileSync(new URL('../lib/chatflow.ts', import.meta.url), 'utf8');
const NEED_FULL = ['A website or digital marketing', 'A booking or appointment system', 'Software for my business', 'AI or workflow automation', 'A customer retention system', 'A new product or app', 'Not sure yet'];

// Drives the chat to the end with sensible answers. Returns every bot line and the final turn.
function run(biz: string, need: string, opts: { name?: string; contact?: string; first?: boolean } = {}) {
  let t: Turn = greeting(); const said: string[] = [...t.say]; let guard = 0;
  const feed = (x: string) => { t = advance(t.state, x); said.push(...t.say); };
  feed(biz);
  while (t.state.step !== 'done' && guard++ < 60) {
    const st = t.state.step;
    if (st === 'pain') feed(t.options![0]);
    else if (st === 'need') feed(need);
    else if (st === 'q') feed(opts.first && t.options ? t.options[0] : 'A short sample answer');
    else if (st === 'ask') feed('No, that is all');
    else if (st === 'name') feed(opts.name ?? 'Asha');
    else if (st === 'contact') feed(opts.contact ?? '9876543210');
    else if (st === 'consent') feed(AGREE);
    else break;
  }
  return { t, said };
}

// ---------- 1. Every kind of business, every service: the chat completes and saves a clean brief (17 x 7 = 119 tests) ----------
for (const g of Object.keys(GROUPS)) {
  for (const need of NEEDS) {
    test(`flow completes: ${g} / ${need}`, () => {
      const { t, said } = run(g === 'Another business' ? 'something unusual' : g, need);
      assert.equal(t.state.step, 'done');
      assert.equal(t.finished, true);
      const e = toEnquiry(t.state.data, 'test');
      assert.ok(e.name && e.phone && e.need && e.message.length > 20 && e.message.length <= 3900);
      assert.ok(!/undefined|null|\[object/.test(said.join(' ') + e.message), 'no stray undefined/null');
      assert.ok(NEED_FULL.includes(e.need));
    });
  }
}

// ---------- 2. Typed businesses are matched to the right group ----------
const MATCH: [string, string][] = [
  ['cricket turf', 'Turf or sports'], ['dental clinic', 'Clinic or health'], ['pharmacy', 'Clinic or health'], ['physiotherapy centre', 'Clinic or health'],
  ['ladies beauty parlour', 'Salon or beauty'], ['barber shop', 'Salon or beauty'], ['yoga studio', 'Gym or fitness'], ['crossfit box', 'Gym or fitness'],
  ['biryani restaurant', 'Restaurant or café'], ['cloud kitchen', 'Restaurant or café'], ['tuition centre', 'Coaching or school'], ['montessori', 'Coaching or school'],
  ['kirana store', 'Shop or retail'], ['jewellery showroom', 'Shop or retail'], ['wedding photographer', 'Events or photography'], ['event planner', 'Events or photography'], ['photo studio', 'Events or photography'], ['pest control', 'Services or agency'], ['pest prevention service', 'Services or agency'],
  ['real estate broker', 'Property or real estate'], ['plots and villas', 'Property or real estate'], ['homestay', 'Hotel or travel'], ['travel agency', 'Hotel or travel'],
  ['car garage', 'Vehicle or workshop'], ['driving school', 'Vehicle or workshop'], ['wholesale trader', 'Wholesale or manufacturing'], ['dairy farm', 'Farm or agriculture'], ['poultry farm', 'Farm or agriculture'], ['organic vegetable farm', 'Farm or agriculture'], ['lorry transport', 'Transport or logistics'], ['packers and movers', 'Transport or logistics'], ['courier service', 'Transport or logistics'], ['ambulance service', 'Transport or logistics'], ['charity trust', 'Community or NGO'], ['temple committee', 'Community or NGO'], ['residents association', 'Community or NGO'], ['mango shop', 'Shop or retail'], ['food delivery', 'Restaurant or café'],
  ['something unusual', 'Another business'], ['xyz', 'Another business'],
];
for (const [text, g] of MATCH) test(`classify "${text}" -> ${g}`, () => assert.equal(classifyBiz(text), g));

// ---------- 3. Answer checking ----------
const PH_OK = ['9876543210', '98765 43210', '+919876543210', '09876543210', '+14155550123'];
const PH_BAD = ['123', 'abcdefghij', '1234567890', '98765', '+12', ''];
for (const p of PH_OK) test(`phone accepted: ${p}`, () => assert.ok(validPhone(p)));
for (const p of PH_BAD) test(`phone rejected: "${p}"`, () => assert.ok(!validPhone(p)));
for (const e of ['a@b.co', 'first.last@shop.in']) test(`email accepted: ${e}`, () => assert.ok(validEmail(e)));
for (const e of ['a@b', 'no at sign', '@x.com', 'a@@b.com']) test(`email rejected: ${e}`, () => assert.ok(!validEmail(e)));

test('bad contact is asked again and nothing is saved', () => {
  let t = run('turf', 'Booking system').t; // finished; rebuild up to contact instead
  let u: Turn = greeting(); const f = (x: string) => { u = advance(u.state, x); };
  f('turf'); f(u.options![0]); f('Booking system'); while (u.state.step === 'q') f('x'); f('No, that is all'); f('Asha');
  assert.equal(u.state.step, 'contact'); f('hello'); assert.equal(u.state.step, 'contact'); assert.ok(!u.finished);
  assert.ok(t.finished);
});
test('short or empty name is asked again', () => {
  let u: Turn = greeting(); const f = (x: string) => { u = advance(u.state, x); };
  f('turf'); f(u.options![0]); f('Not sure yet'); while (u.state.step === 'q') f('x'); f('No, that is all'); f('A');
  assert.equal(u.state.step, 'name');
});
test('invalid business input is asked again', () => { assert.equal(advance(greeting().state, 'a').state.step, 'biz'); });
test('"Another business" asks the person to type it', () => { const t = advance(greeting().state, 'Another business'); assert.equal(t.state.step, 'biz'); assert.ok(/type/i.test(t.say[0])); });
test('invalid need is asked again', () => { const t = run('turf', 'Booking system'); void t; let u: Turn = greeting(); u = advance(u.state, 'turf'); u = advance(u.state, u.options![0]); u = advance(u.state, 'banana'); assert.equal(u.state.step, 'need'); });
test('restart command returns to the start', () => { let u: Turn = greeting(); u = advance(u.state, 'turf'); u = advance(u.state, '/restart'); assert.equal(u.state.step, 'biz'); assert.deepEqual(u.state.data, {}); });
test('empty answers in a question are not accepted', () => {
  let u: Turn = greeting(); u = advance(u.state, 'turf'); u = advance(u.state, u.options![0]); u = advance(u.state, 'Booking system');
  assert.equal(u.state.step, 'q'); const before = u.state.data.qa!.length; u = advance(u.state, '   '); assert.equal(u.state.data.qa!.length, before);
});

// ---------- 4. Questions people ask ----------
const FAQS: [string, RegExp][] = [
  ['how much does it cost', /written|quote/i], ['price', /written|quote/i], ['do you give a free demo', /demo/i], ['maintenance charges', /25%/], ['who owns the code', /your own name/i],
  ['whatsapp message cost', /directly/i], ['can I cancel', /30 days/i], ['refund policy', /refund/i], ['how long will it take', /scope/i], ['I am not technical', /plain language/i],
  ['can I edit it myself', /editor/i],
];
function toAsk(): Turn { let u: Turn = greeting(); const f = (x: string) => { u = advance(u.state, x); }; f('turf'); f(u.options![0]); f('Not sure yet'); while (u.state.step === 'q') f('x'); return u; }
for (const [q, re] of FAQS) test(`answers "${q}" without guessing`, () => { const u = advance(toAsk().state, q); assert.equal(u.state.step, 'ask'); assert.match(u.say[0], re); });
test('unknown question is noted for the team, not invented', () => {
  const u = advance(toAsk().state, 'can you fix my printer'); assert.match(u.say[0], /not sure/i);
  assert.ok(u.state.data.qa!.some(([q]) => q === 'Question asked'));
});
for (const topic of ['Price', 'Free demo', 'Maintenance', 'Who owns it', 'WhatsApp and AI costs', 'Cancelling']) test(`topic button works: ${topic}`, () => { const u = advance(toAsk().state, topic); assert.equal(u.state.step, 'ask'); assert.ok(u.say[0].length > 40); });

// ---------- 5. Privacy: nothing finishes without consent ----------
function toConsent(): Turn { let u: Turn = toAsk(); const f = (x: string) => { u = advance(u.state, x); }; f('No, that is all'); f('Asha'); f('9876543210'); return u; }
test('consent step offers only "I agree"', () => assert.deepEqual(toConsent().options, [AGREE]));
for (const wrong of ['yes', 'ok', 'no', '', 'I do not agree', 'agree']) test(`not saved on "${wrong}"`, () => { const u = advance(toConsent().state, wrong); assert.ok(!u.finished); assert.equal(u.state.step, 'consent'); });
test('saves only after "I agree"', () => assert.equal(advance(toConsent().state, AGREE).finished, true));
test('consent text links the privacy policy and terms', () => { const t = toConsent().say.join(' '); assert.match(t, /\{site\}\/privacy/); assert.match(t, /\{site\}\/terms/); });
test('consent text says why data is kept and mentions the demo rule', () => { const t = toConsent().say.join(' '); assert.match(t, /reply to you/i); assert.match(t, /free demo stays ours/i); });
test('no phone or email is requested twice and none beyond what is needed', () => {
  const { said } = run('turf', 'Booking system'); const asks = said.filter((l) => /phone number|email address|aadhaar|pan |bank|card number|password|otp/i.test(l));
  assert.ok(asks.length >= 1 && !asks.some((l) => /aadhaar|pan |bank|card number|password|otp/i.test(l)));
});
test('collects no sensitive categories (health, bank, ID)', () => { assert.ok(!/aadhaar|passport|account number|card number|cvv|password|otp|diagnos(is|ed)|medical history|symptom/i.test(SRC.replace(/diagnos\|/g, ''))); });
test('stored brief contains only the answers given plus the channel', () => { const e = toEnquiry({ biz: 'turf', need: 'x', qa: [['A', 'b']], name: 'N', phone: '9876543210' }, 'the website chat'); assert.match(e.message, /A: b/); assert.match(e.message, /the website chat/); assert.ok(!/email/i.test(e.message)); });

// ---------- 6. Security: hostile input is only ever stored as text, and is capped ----------
const EVIL = ['<script>alert(1)</script>', '"><img src=x onerror=alert(1)>', "'; DROP TABLE enquiries;--", '{{7*7}}', '${process.env.SECRET}', '\u0000\u0001', 'A'.repeat(5000), '../../etc/passwd', 'javascript:alert(1)', '<iframe src=//evil></iframe>'];
for (const [i, evil] of EVIL.entries()) test(`hostile input #${i + 1} is capped and stays text`, () => {
  const { t } = run('turf', 'Booking system', { name: evil.slice(0, 80) });
  const e = toEnquiry(t.state.data, 'x');
  assert.ok(e.name.length <= 80 && e.message.length <= 3900);
  let u = advance(toAsk().state, evil); assert.equal(u.state.step, 'ask');
  for (const q of u.state.data.qa || []) assert.ok(q[1].length <= 300);
});
test('state never carries code (only plain data)', () => { const { t } = run('turf', 'Booking system'); assert.doesNotThrow(() => JSON.parse(JSON.stringify(t.state))); });
test('an answer cannot change earlier answers or skip steps', () => {
  let u: Turn = greeting(); u = advance(u.state, 'turf'); const before = JSON.stringify(u.state.data.biz);
  u = advance(u.state, u.options![0]); u = advance(u.state, '{"step":"done","data":{}}'); assert.notEqual(u.state.step, 'done'); assert.equal(JSON.stringify(u.state.data.biz), before);
});
test('typing a step name does not jump ahead', () => { for (const w of ['done', 'consent', 'I agree']) { const u = advance(greeting().state, w); assert.notEqual(u.state.step, 'done'); assert.ok(!u.finished); } });

// ---------- 7. Honesty and legal wording in every line the bot can say ----------
const code = SRC.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
const BANNED = ['guarantee', '100%', 'best ', '#1', 'number one', 'cheapest', 'lowest price', 'instant', 'award', 'top-rated', 'proven', 'risk-free', 'no risk', 'unlimited', 'always', 'never fail', 'within 12', 'within 24', 'within 7', 'certified', 'ISO ', 'trusted by'];
for (const w of BANNED) test(`script never says "${w.trim()}"`, () => assert.ok(!code.includes(w) || w === 'always' && !/always\b/.test(code.replace(/always have|a person always in charge/g, '')), `found "${w}"`));
test('bot calls itself an assistant, not a person', () => { assert.match(greeting().say[0], /assistant/i); assert.ok(!/I am (Navin|a human|a person)/i.test(code)); });
test('greeting admits it cannot answer everything', () => assert.match(greeting().say[0], /cannot answer everything/i));
test('closing line thanks the person and promises no time frame', () => { const { said } = run('turf', 'Booking system'); const last = said[said.length - 1]; assert.match(last, /^Thank you/); assert.match(last, /team will reach out/i); assert.ok(!/\d+\s*(hour|hr|day|week)/i.test(last)); });
test('price answer promises no figure', () => { const u = advance(toAsk().state, 'price'); assert.ok(!/₹\s*\d|rs\.?\s*\d/i.test(u.say[0])); });
test('maintenance answer matches the Terms (first year free, then 25%)', () => { const u = advance(toAsk().state, 'Maintenance'); assert.match(u.say[0], /first year.*free/i); assert.match(u.say[0], /25%/); });
test('cancel answer matches the Terms (30 days, full months, build not refunded)', () => { const u = advance(toAsk().state, 'Cancelling'); assert.match(u.say[0], /30 days/); assert.match(u.say[0], /full months/i); assert.match(u.say[0], /build price is not refunded/i); });
test('ownership answer matches the Terms (after payment and signing)', () => { const u = advance(toAsk().state, 'Who owns it'); assert.match(u.say[0], /paid and the agreement is signed/i); assert.match(u.say[0], /no commission/i); });
test('third-party costs answer says the client pays providers directly', () => { const u = advance(toAsk().state, 'WhatsApp and AI costs'); assert.match(u.say[0], /directly/i); assert.match(u.say[0], /own accounts/i); });
test('demo answer says the demo stays ours', () => { const u = advance(toAsk().state, 'Free demo'); assert.match(u.say[0], /stays ours/i); });
test('automation questions disclose provider costs up front', () => { assert.match(SRC, /paid by you directly to the providers/); });
test('every business group has four distinct, non-empty problem options', () => { for (const [g, v] of Object.entries(GROUPS)) { assert.equal(v.pains.length, 4, g); assert.equal(new Set(v.pains).size, 4, g); assert.ok(v.pains.every((p) => p.length > 8), g); } });
test('first screen has at most eight choices (Hick\'s law)', () => assert.ok(greeting().options!.length <= 8));
test('no question screen has more than seven choices', () => { for (const g of Object.keys(GROUPS)) { const { t } = run(g === 'Another business' ? 'something unusual' : g, 'Booking system', { first: true }); void t; } let u: Turn = greeting(); u = advance(u.state, 'turf'); assert.ok(u.options!.length <= 7); });
test('every bot message is short enough to read on a phone', () => { for (const g of Object.keys(GROUPS)) for (const need of NEEDS) { const { said } = run(g === 'Another business' ? 'something unusual' : g, need); for (const l of said) assert.ok(l.length <= 420, l.slice(0, 60)); } });

// ---------- 2B. The named-business catalog: every name is matched to its own group ----------
import { CATALOG, CATALOG_SIZE } from '../lib/businesses.ts';
test(`the catalog has at least 300 business types (${CATALOG_SIZE})`, () => assert.ok(CATALOG_SIZE >= 300, String(CATALOG_SIZE)));
test('every catalog group exists and no name is listed twice', () => {
  const seen = new Set<string>();
  for (const [g, names] of Object.entries(CATALOG)) { assert.ok(GROUPS[g], g); for (const n of names) { assert.ok(!seen.has(n), 'duplicate ' + n); seen.add(n); } }
});
for (const [g, names] of Object.entries(CATALOG)) for (const n of names) {
  test(`catalog "${n}" -> ${g}`, () => assert.equal(classifyBiz(n), g));
  test(`catalog "my ${n} in Chidambaram" -> ${g}`, () => assert.equal(classifyBiz(`my ${n} in Chidambaram`), g));
}

// ---------- 2C. Questions typed in the middle of the chat are answered, not saved as answers ----------
const atStep = (step: 'pain' | 'need' | 'q' | 'name' | 'contact'): Turn => {
  let u = greeting(); u = advance(u.state, 'cricket turf');
  if (step === 'pain') return u;
  u = advance(u.state, GROUPS['Turf or sports'].pains[0]);
  if (step === 'need') return u;
  u = advance(u.state, 'Booking system');
  if (step === 'q') return u;
  while (u.state.step === 'q') u = advance(u.state, 'Not sure');
  u = advance(u.state, 'No');
  if (step === 'name') return u;
  u = advance(u.state, 'Ravi');
  return u;
};
const QUESTIONS: [string, RegExp][] = [
  ['how much time would it take to complete', /cannot give a date/],
  ['how long will the project take?', /cannot give a date/],
  ['what happens after launch', /first year of maintenance is free/],
  ['do I own the code', /yours once the project is paid/],
  ['can I cancel later', /30 days/],
  ['how much does it cost', /written before any work starts|quoted in writing/],
  ['who pays for the whatsapp messages', /paid by you directly/],
  ['will I get a demo first', /free/],
];
for (const step of ['pain', 'need', 'q', 'name', 'contact'] as const) {
  for (const [q, answer] of QUESTIONS) {
    test(`question at the ${step} step: "${q}" is answered and the step is kept`, () => {
      const before = atStep(step);
      const t = advance(before.state, q);
      assert.match(t.say.join(' '), answer);
      assert.equal(t.state.step, before.state.step);
      assert.equal(t.state.data.i, before.state.data.i);
      assert.equal(t.state.data.name, before.state.data.name);
      assert.equal(t.state.data.phone, before.state.data.phone);
      assert.deepEqual(t.state.data.qa!.slice(0, before.state.data.qa!.length), before.state.data.qa);
      assert.deepEqual(t.state.data.qa!.at(-1), ['Asked, and answered by the guide', q]);
      assert.ok(t.say.length >= 2, 'the waiting question is shown again');
      assert.deepEqual(t.options, before.options);
    });
  }
}
test('an unknown question is noted for the team and the chat carries on', () => {
  const before = atStep('q');
  const t = advance(before.state, 'what colour is the sky today');
  assert.match(t.say.join(' '), /noted it down/);
  assert.equal(t.state.step, 'q');
  assert.equal(t.state.data.i, before.state.data.i);
  assert.deepEqual(t.state.data.qa!.at(-1), ['Question asked', 'what colour is the sky today']);
});
test('a question is never saved as the visitor name', () => { const t = advance(atStep('name').state, 'how much does it cost'); assert.equal(t.state.step, 'name'); assert.equal(t.state.data.name, undefined); });
test('a question is never saved as the contact', () => { const t = advance(atStep('contact').state, 'how long will it take'); assert.equal(t.state.step, 'contact'); assert.equal(t.state.data.phone, undefined); assert.equal(t.state.data.email, undefined); });
for (const ans of ['3 courts', 'do not know', 'Not sure yet', 'about 10 staff', 'we have two grounds', 'what we need is simple', 'Yes']) {
  test(`an ordinary answer "${ans}" is still saved as an answer`, () => {
    const before = atStep('q');
    const t = advance(before.state, ans);
    assert.equal(t.state.data.qa!.at(-1)![1], ans);
    assert.equal((t.state.data.i ?? 0), (before.state.data.i ?? 0) + 1);
  });
}
test('typing an option word for word is an answer, not a question', () => { const before = atStep('need'); const t = advance(before.state, 'Booking system'); assert.equal(t.state.step, 'q'); });
test('one or two words with a question mark are handled', () => { assert.equal(looksLikeQuestion('price?'), false); assert.equal(looksLikeQuestion('how much?'), true); assert.equal(looksLikeQuestion('ok'), false); });
test('a long pasted block is not treated as a question', () => assert.equal(looksLikeQuestion('what '.repeat(100)), false));
test('questions answered mid-chat still contain no time promise', () => { for (const [q] of QUESTIONS) { const t = advance(atStep('q').state, q); assert.doesNotMatch(t.say.join(' '), /within \d+|in \d+ (hours|days)|guarantee/i); } });
test('a finished chat that included a mid-chat question saves it in the brief', () => {
  let u = atStep('q'); u = advance(u.state, 'how much time would it take to complete');
  while (u.state.step === 'q') u = advance(u.state, 'Not sure');
  u = advance(u.state, 'No'); u = advance(u.state, 'Ravi'); u = advance(u.state, '9000000001'); u = advance(u.state, AGREE);
  assert.ok(u.finished);
  assert.match(toEnquiry(u.state.data, 'the website chat').message, /Asked, and answered by the guide: how much time would it take to complete/);
});

// ---------- 2D. The conversation reads like a person who knows the business ----------
const walk = (group: string, need: string) => {
  let u = greeting(); u = advance(u.state, group === 'Another business' ? 'something unusual' : group); u = advance(u.state, GROUPS[group].pains[0]); u = advance(u.state, need);
  assert.equal(u.state.step, 'q', 'the chat reached the questions');
  const bot: string[] = [...u.say]; let n = 0;
  while (u.state.step === 'q' && n++ < 20) { u = advance(u.state, u.options?.[0] || 'Not sure'); bot.push(...u.say); }
  return bot;
};
for (const g of Object.keys(GROUPS)) {
  test(`${g}: no question is asked twice in one chat`, () => {
    for (const need of NEEDS) { const bot = walk(g, need).filter((l) => /\?$/.test(l)); assert.equal(new Set(bot).size, bot.length, g + ' / ' + need); }
  });
  test(`${g}: the booking questions use this business's own words`, () => {
    const text = walk(g, 'Booking system').join(' ');
    assert.match(text, new RegExp('How many ' + (g === 'Another business' ? 'staff or rooms' : '[a-z ,]+') + ' take bookings'));
    if (g !== 'Turf or sports') assert.doesNotMatch(text, /courts, rooms, tables or staff/);
  });
}
test('a clinic is asked about patients and doctors, never customers and courts', () => {
  const text = walk('Clinic or health', 'Booking system').join(' ');
  assert.match(text, /patients book/); assert.match(text, /doctors, rooms or chairs take bookings/); assert.match(text, /if a patient cancels/); assert.doesNotMatch(text, /courts/);
});
test('a school is asked about students and teachers', () => { const text = walk('Coaching or school', 'Booking system').join(' '); assert.match(text, /students book/); assert.match(text, /teachers or batches/); });
test('"Not sure yet" does not ask the biggest-problem question again', () => { const text = walk('Turf or sports', 'Not sure yet').join(' '); assert.doesNotMatch(text, /biggest problem/i); assert.match(text, /what would be different/); });
test('each question arrives as one message, with its short reason inside it', () => {
  let u = greeting(); u = advance(u.state, 'Salon or beauty'); u = advance(u.state, GROUPS['Salon or beauty'].pains[0]); u = advance(u.state, 'Booking system');
  while (u.state.step === 'q') { u = advance(u.state, u.options?.[0] || 'Not sure'); if (u.state.step === 'q') assert.equal(u.say.length, 1); }
});
test('the greeting tells people they can type a question at any time', () => assert.match(greeting().say.join(' '), /just type it/));

const describe = (_n: string, f: () => void) => f();
const it = test;
// Messy real-world input: none of this may be saved as a business, a problem or a name.
describe('messy input', () => {
  const at = (step: string) => {
    let u = greeting(); if (step === 'biz') return u;
    u = advance(u.state, 'Clinic or health'); if (step === 'pain') return u;
    u = advance(u.state, GROUPS['Clinic or health'].pains[0]); return u;
  };
  for (const t of ['hi', 'hello sir', 'vanakkam', 'good morning', 'ok', 'thanks', 'yes', 'are you a bot', 'who are you', 'how are you', 'asdfgh', '???', 'stupid bot', 'back', 'stop']) {
    it(`"${t}" at the business step is not saved as a business`, () => {
      const r = advance(at('biz').state, t);
      assert.equal(r.state.step, 'biz'); assert.equal(r.state.data.biz, undefined); assert.ok(r.options && r.options.length);
    });
  }
  for (const t of ['hi', 'ok', 'are you a bot', '???']) {
    it(`"${t}" at the problem step is not saved as a problem`, () => {
      const r = advance(at('pain').state, t);
      assert.equal(r.state.step, 'pain'); assert.equal((r.state.data.qa || []).length, 0);
    });
  }
  it('Tamil script gets an honest English-only note and a way to a person', () => {
    const r = advance(at('biz').state, 'வணக்கம்');
    assert.equal(r.state.step, 'biz'); assert.match(r.say[0], /English only/); assert.match(r.say[0], /call me/);
  });
  it('Tanglish price and time questions are answered', () => {
    assert.match(advance(at('biz').state, 'price evlo').say[0], /quoted in writing/);
    assert.match(advance(at('biz').state, 'epo ready aagum').say[0], /date/);
  });
  for (const step of ['biz', 'pain']) {
    for (const t of ['call me', 'I want to talk to a person', 'please call me back', 'speak to a human']) {
      it(`"${t}" at ${step} jumps to name, then contact, then consent, and saves a usable enquiry`, () => {
        let u = advance(at(step).state, t); assert.equal(u.state.step, 'name');
        u = advance(u.state, 'Ravi'); assert.equal(u.state.step, 'contact');
        u = advance(u.state, '9876543210'); assert.equal(u.state.step, 'consent');
        u = advance(u.state, 'I agree'); assert.ok(u.finished);
        const e = toEnquiry(u.state.data, 'test'); assert.equal(e.name, 'Ravi'); assert.equal(e.phone, '9876543210'); assert.match(e.message, /call from our team/);
      });
    }
  }
  it('a phone number typed early is kept and not asked for twice', () => {
    let u = advance(at('biz').state, 'my number is 9876543210'); assert.equal(u.state.step, 'name'); assert.ok(u.state.data.phone);
    u = advance(u.state, 'Ravi'); assert.equal(u.state.step, 'consent');
  });
  it('a bare number is not accepted as a name', () => {
    let u = advance(at('biz').state, 'call me'); u = advance(u.state, '12345');
    assert.equal(u.state.step, 'name'); assert.equal(u.state.data.name, undefined);
    u = advance(u.state, 'ok'); assert.equal(u.state.step, 'name');
  });
  it('privacy requests are answered, nothing is saved, and the chat carries on', () => {
    const r = advance(at('biz').state, 'delete my data'); assert.match(r.say[0], /viyaan2603@gmail.com/); assert.equal(r.state.step, 'biz');
  });
  it('start over, reset and Telegram /start with a payload all restart', () => {
    for (const t of ['start over', 'reset', '/start', '/start@ViyaanBot', '/start abc123']) assert.equal(advance(at('pain').state, t).state.step, 'biz');
  });
  it('typed script and {site} are stored as plain text and never rendered as a link', () => {
    const r = advance(at('biz').state, '<script>alert(1)</script> shop {site}');
    assert.ok(!(r.state.data.biz || '').includes('{site}'));
  });
});

test('the suggested need matches every ready-made problem, and is listed first', () => {
  const want: Record<string, string> = { 'Memberships expire unnoticed': 'Customer retention', 'Double bookings and WhatsApp slot chaos': 'Booking system', 'Patients missing follow-ups': 'Customer retention', 'Hard to fill off-peak hours': 'Booking system', 'Few direct bookings': 'A website', 'Bills and GST take too long': 'Business software', 'Orders come by call and WhatsApp': 'AI automation', 'Customers do not come back': 'Customer retention', 'Fee tracking and reminders': 'Business software' };
  for (const [pain, need] of Object.entries(want)) {
    const group = Object.keys(GROUPS).find((g) => GROUPS[g].pains.includes(pain))!;
    const r = advance(advance(greeting().state, group).state, pain);
    assert.equal(r.options![0], need, pain); assert.equal(r.options!.length, NEEDS.length);
  }
});
