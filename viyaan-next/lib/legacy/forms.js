// The enquiry and review forms. The visitor's own WhatsApp or email app opens with the message written out, and
// they press send there. The enquiry form also saves a copy to our private database (see /api/enquiry), after the
// visitor ticks the privacy box. The review form saves the review for approval (see /api/review); nothing is shown until approved.
import { contact } from './config.js';

const wa = (contact.whatsapp || '').replace(/\D/g, '');
const mail = (contact.email || '').trim();

export const clean = (v) => String(v || '').replace(/\s+/g, ' ').trim();
export const cleanBlock = (v) => String(v || '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();

export function validPhone(raw) {
  const v = String(raw || '').trim();
  const d = v.replace(/\D/g, '');
  if (/^[6-9]\d{9}$/.test(d)) return true; // Indian mobile, 10 digits
  if (/^(91|0)[6-9]\d{9}$/.test(d)) return true; // with +91 or 0
  return v.startsWith('+') && d.length >= 8 && d.length <= 15; // other countries
}
export const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());

export function send(channel, subject, text, note) {
  const useMail = channel === 'email' ? !!mail : !wa && !!mail;
  if (!useMail && wa) {
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    note.textContent = 'WhatsApp is opening with your message. Press send there and we’ll reply soon. If it didn’t open, message us on +91 73391 29828.';
    return true;
  }
  if (useMail) {
    location.href = `mailto:${mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    note.textContent = `Your email app is opening with your message. Press send there. No email app? Write to ${mail}.`;
    return true;
  }
  note.textContent = 'Our contact details are being set up. Please check back soon.';
  return false;
}

// keep what was typed if the visitor leaves the page and comes back (this tab only)
function keepDraft(form, key) {
  const fields = [...form.querySelectorAll('input:not([type=checkbox]):not([type=radio]), textarea, select')];
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || '{}');
    fields.forEach((f) => { if (saved[f.name] && !f.value) f.value = saved[f.name]; });
  } catch { /* storage blocked: nothing to restore */ }
  form.addEventListener('input', () => {
    try { sessionStorage.setItem(key, JSON.stringify(Object.fromEntries(fields.map((f) => [f.name, f.value])))); } catch { /* ignore */ }
  });
  return () => { try { sessionStorage.removeItem(key); } catch { /* ignore */ } };
}

export function fail(form, note, bad, message) {
  form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
  bad.forEach((el) => el.setAttribute('aria-invalid', 'true'));
  note.textContent = message;
  bad[0]?.focus();
}

export function lockButtons(form) {
  const btns = form.querySelectorAll('button[type=submit]');
  btns.forEach((b) => { b.disabled = true; });
  setTimeout(() => btns.forEach((b) => { b.disabled = false; }), 2500);
}

function setupEnquiry(form) {
  const note = form.querySelector('[data-note]');
  const forget = keepDraft(form, 'viyaan-enquiry');
  if (!wa) form.querySelector('button[value=email]')?.remove();
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (form.querySelector('button[type=submit]:disabled')) return;
    const f = form.elements;
    const name = clean(f.name.value), phone = clean(f.phone.value), email = clean(f.email.value);
    const message = cleanBlock(f.message.value), need = clean(f.need.value), budget = clean(f.budget?.value);
    const bad = [];
    if (!name) bad.push(f.name);
    if (phone && !validPhone(phone)) bad.push(f.phone);
    if (email && !validEmail(email)) bad.push(f.email);
    if (!phone && !email) bad.push(f.phone);
    if (!message) bad.push(f.message);
    if (bad.length) {
      const msg = !name ? 'Please add your name.'
        : (!phone && !email) ? 'Please add a phone number or an email, so we can reply.'
        : (phone && !validPhone(phone)) ? 'That phone number doesn’t look right. Use 10 digits, or start with + and the country code.'
        : (email && !validEmail(email)) ? 'That email address doesn’t look right.'
        : 'Please add a few words about your business.';
      return fail(form, note, bad, msg);
    }
    if (!f.privacy.checked) return fail(form, note, [f.privacy], 'Please tick the box to agree to the privacy policy.');
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    const text = [
      `Hello Viyaan, I'm ${name}.`,
      phone ? `Phone: ${phone}` : null,
      email ? `Email: ${email}` : null,
      `I need: ${need}`,
      budget ? `Budget: ${budget}` : null,
      '',
      message,
      '',
      `Tips and offers: ${f.updates.checked ? 'yes, please' : 'no'}`,
    ]
    .filter((l) => l !== null).join('\n');
    lockButtons(form);
    // Save a copy for the Viyaan admin app. This never blocks or replaces WhatsApp or email.
    try {
      fetch('/api/enquiry', {
        method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, need, budget, message, marketing: f.updates.checked, consent: true, website: f.website?.value || '' }),
      }).catch(() => {});
    } catch { /* the message still opens below */ }
    if (send(e.submitter?.value, 'Enquiry from ' + name, text, note)) forget();
  });
}

function setupReview(form) {
  const note = form.querySelector('[data-note]');
  const forget = keepDraft(form, 'viyaan-review');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.querySelector('button[type=submit]:disabled')) return;
    const f = form.elements;
    const name = clean(f.name.value), business = clean(f.business.value), service = clean(f.service.value);
    const rating = Number(form.querySelector('input[name=rating]:checked')?.value || 0);
    const review = cleanBlock(f.review.value);
    if (!name) return fail(form, note, [f.name], 'Please add your name.');
    if (!rating) return fail(form, note, [form.querySelector('input[name=rating]')], 'Please choose a star rating.');
    if (review.length < 10) return fail(form, note, [f.review], 'Please write a few words about working with us.');
    if (!f.publish.checked) return fail(form, note, [f.publish], 'Please tick the box so we may publish your review.');
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    lockButtons(form);
    note.textContent = 'Sending your review…';
    let ok = false;
    try {
      const res = await fetch('/api/review', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, business, service, rating, review, consent: true, website: f.website?.value || '' }),
      });
      ok = res.ok;
      if (res.status === 429) { note.textContent = 'You have sent a few reviews already. Please try again later.'; return; }
    } catch { /* falls through to the message below */ }
    if (ok) {
      forget();
      form.reset();
      note.textContent = 'Thank you. Your review reached us. We will read it and add it to this page once we have checked it.';
      return;
    }
    // Saving failed: keep the visitor's words and offer the old route so nothing is lost.
    const text = ['Review for Viyaan', `Name: ${name}`, business ? `Business: ${business}` : null, `Project: ${service}`, `Rating: ${rating} out of 5`, '', review, '', 'I agree that Viyaan may publish my name, business, rating and review on its website.'].filter((l) => l !== null).join('\n');
    if (!send('whatsapp', 'Review from ' + name, text, note)) note.textContent = 'We could not send your review just now. Please try again in a few minutes.';
    else forget();
  });
}

export function setupForms() {
  const enquiry = document.querySelector('form[data-form=enquiry]');
  if (enquiry) setupEnquiry(enquiry);
  const review = document.querySelector('form[data-form=review]');
  if (review) setupReview(review);
}
