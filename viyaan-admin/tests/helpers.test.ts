// Unit tests for the admin's small helpers: dates, WhatsApp links, template filling, enquiry source and money totals.
import assert from 'node:assert/strict';
import test from 'node:test';
import { addDays, daysLeft, fill, inr, sourceOf, todayIST, waLink } from '../lib/format.ts';
import { totals } from '../lib/money.ts';

test('inr formats rupees with Indian grouping', () => { assert.equal(inr(40000), '₹40,000'); assert.equal(inr('1250000'), '₹12,50,000'); assert.equal(inr(null), '₹0'); });
test('daysLeft: today is 0, tomorrow 1, yesterday -1, empty is null', () => {
  assert.equal(daysLeft(todayIST()), 0); assert.equal(daysLeft(addDays(1)), 1); assert.equal(daysLeft(addDays(-1)), -1); assert.equal(daysLeft(null), null);
});
test('addDays adds whole days in India time', () => assert.equal(daysLeft(addDays(30)), 30));
test('waLink adds 91 to a ten digit number', () => assert.equal(waLink('73391 29828'), 'https://wa.me/917339129828'));
test('waLink handles a leading zero and +91', () => { assert.equal(waLink('07339129828'), 'https://wa.me/917339129828'); assert.equal(waLink('+91 73391 29828'), 'https://wa.me/917339129828'); });
test('waLink refuses numbers that are too short or empty', () => { assert.equal(waLink('12345'), null); assert.equal(waLink(''), null); assert.equal(waLink(null), null); });
test('waLink encodes the message', () => assert.ok(waLink('7339129828', 'Hi & bye')!.endsWith('?text=Hi%20%26%20bye')));
test('fill replaces known words and leaves unknown ones', () => assert.equal(fill('Hi {name}, {x}', { name: 'Ravi' }), 'Hi Ravi, {x}'));
test('fill does not run anything inside the values', () => assert.equal(fill('{name}', { name: '<script>alert(1)</script>' }), '<script>alert(1)</script>'));
test('sourceOf reads the channel from the brief', () => {
  assert.equal(sourceOf('Business: x\n(Sent through the website chat)'), 'Website chat');
  assert.equal(sourceOf('x (Sent through the Telegram bot by @ravi)'), 'Telegram bot');
  assert.equal(sourceOf('plain message from the old form'), 'Contact form');
  assert.equal(sourceOf(null), 'Contact form');
});
test('totals add up and round to paise', () => {
  assert.deepEqual(totals([{ qty: 2, rate: 1000 }, { qty: 1, rate: 500.5 }], 18), { subtotal: 2500.5, tax: 450.09, total: 2950.59 });
  assert.deepEqual(totals([], 18), { subtotal: 0, tax: 0, total: 0 });
  assert.deepEqual(totals([{ qty: '3', rate: '100' }], ''), { subtotal: 300, tax: 0, total: 300 });
});
