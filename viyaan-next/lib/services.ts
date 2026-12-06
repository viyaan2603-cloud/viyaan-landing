// The five service pages. Everything here is shown on the site and in search results, so it only says what we do.
export type Service = {
  slug: string; key: string; hook: string; name: string; need: string; title: string; description: string;
  h1: [string, string]; lead: string; forWho: string[]; gets: string[]; logic: [string, string][];
  img: string; alt: string; phone?: boolean; faq: [string, string][];
};

export const SERVICES: Service[] = [
  {
    slug: 'websites', key: 'web', hook: 'Your next customer is searching right now. What do they find?', name: 'Websites', need: 'A website or digital marketing',
    title: 'Website design for small businesses in Chidambaram and Tamil Nadu | Viyaan',
    description: 'Fast, mobile-first websites that bring customers: easy to find on Google, built so a visitor can call, book or order in two taps. Free prototype and written quote in 7 days.',
    h1: ['A website that', 'brings customers.'],
    lead: 'Most of your customers will find you on a phone. We build websites that load fast, show up on Google, and make the next step obvious: call, book or order.',
    forWho: ['Cafés, restaurants and shops', 'Clinics, salons and gyms', 'Coaching centres, studios and local services'],
    gets: ['A fast, phone-first design in your brand, not a template', 'Pages that show up when people search for what you do', 'Call, WhatsApp and booking buttons placed where people tap', 'A contact or enquiry form that reaches you instantly', 'Simple updates: change a price or a photo yourself, or ask us'],
    logic: [['Starts from your customer’s question', 'We list what a visitor wants to know before they call you, and answer it on the page.'], ['One goal per page', 'Each page has one job: get the visitor to call, book or ask. Nothing competes with it.'], ['Enquiries never get lost', 'Every form and call button feeds one place, so a message is never missed between tools.']],
    img: 'cafe-desktop', alt: 'Sample café website with a menu, today’s favourites and a table booking bar',
    faq: [['How fast can I see my website?', 'Within 7 days of telling us your idea you get a prototype to look through and a written quote. You decide afterwards.'], ['Will it work well on phones?', 'Yes. We design for the phone first, because most of your customers will open it there.'], ['Who owns the website?', 'You do. Everything is yours: the code, the design, your data and your accounts, all in your own name, with no lock-in.']],
  },
  {
    slug: 'booking-systems', key: 'book', hook: 'How many times today did you type “yes, 7 PM is free”?', name: 'Booking systems', need: 'A booking or appointment system',
    title: 'Online booking and appointment systems for turfs, clinics and salons | Viyaan',
    description: 'Online booking systems for turfs, clinics, salons and studios: customers see free slots, book and pay an advance, and get WhatsApp reminders. No double bookings. Free prototype in 7 days.',
    h1: ['Bookings that', 'run themselves.'],
    lead: 'Customers see the free slots, book and pay a small advance online. A WhatsApp reminder goes out before they arrive. You stop answering the same “is 7 PM free?” message all day.',
    forWho: ['Turfs and sports courts', 'Clinics and consultation practices', 'Salons, studios and classes'],
    gets: ['A live calendar that shows only the slots that are really free', 'Advance payment online to hold a slot, so fewer no-shows', 'WhatsApp reminders before the booking', 'A simple view for your staff of today’s bookings', 'Cancellation and rescheduling that follow your rules'],
    logic: [['Your rules, not a template', 'Slot lengths, prices, advance amounts and what happens on a cancellation are written down first, then built in.'], ['A slot can only be sold once', 'A booked slot is locked, so two people can never book the same time, even if they tap together.'], ['Failures are handled on purpose', 'A dropped connection or a double tap does not charge twice or lose a booking.']],
    img: 'booking-phone', phone: true, alt: 'Sample turf booking app: pick a day and a time, then pay a small advance to hold the slot',
    faq: [['Can customers pay an advance online?', 'Yes. The advance holds the slot and the balance is paid as you decide.'], ['Does it work for a clinic as well as a turf?', 'Yes. The rules differ, for example appointment lengths and doctors instead of courts, and we build around yours.'], ['Do customers need an app?', 'No. They book from a link on their phone, with no download.']],
  },
  {
    slug: 'business-software', key: 'soft', hook: 'Right now, can you say exactly who needs a call back today?', name: 'Business software', need: 'Software for my business',
    title: 'Custom business software: enquiries, customers, bills and GST in one place | Viyaan',
    description: 'Custom software for small businesses: enquiries, customers, bookings, bills and GST in one screen your team uses every day, built around how you work. Free prototype in 7 days.',
    h1: ['Software for', 'your day.'],
    lead: 'Enquiries in WhatsApp, customers in a notebook, bills in a spreadsheet. We bring them into one screen built around how your team actually works, not the other way round.',
    forWho: ['Businesses running on notebooks, spreadsheets and WhatsApp', 'Front desks that lose track of follow-ups', 'Owners who want one view of the day'],
    gets: ['One record for every enquiry, customer, booking and bill', 'A board that shows where every enquiry stands', 'Follow-up reminders so no enquiry goes cold', 'Bills and GST in the same place', 'Different views for the owner and the staff'],
    logic: [['We model your process first', 'We map how an enquiry becomes a customer in your business, with your stages and your rules.'], ['One source of truth', 'Everyone sees the same record. Nothing is typed twice and nothing disagrees.'], ['Each person sees what their job needs', 'Staff see their work, the owner sees the whole business.']],
    img: 'crm-desktop', alt: 'Sample business dashboard: new enquiries, follow-ups due, confirmed bookings and bills paid',
    faq: [['Is this off-the-shelf software?', 'No. It is built around your business and your rules, so it fits how your team works.'], ['Can it handle bills and GST?', 'Yes, bills and GST sit alongside your customers and bookings.'], ['Who owns the data?', 'You do. Your customers’ details stay private and yours.']],
  },
  {
    slug: 'ai-automation', key: 'ai', hook: 'It is 11 PM. A customer asks if you are open. Who answers?', name: 'AI and automation', need: 'AI or workflow automation',
    title: 'AI and WhatsApp automation for small businesses | Viyaan',
    description: 'AI assistants and workflow automation for small businesses: answers common questions on WhatsApp, takes bookings, and hands the unusual cases to your staff. Free prototype in 7 days.',
    h1: ['Answers in seconds,', 'day and night.'],
    lead: 'An assistant on WhatsApp answers the questions you answer fifty times a day and takes the booking. When something is unusual, it hands over to your team with the full history.',
    forWho: ['Businesses that get the same questions all day', 'Owners who miss enquiries after hours', 'Teams doing repeat work by hand'],
    gets: ['A WhatsApp assistant that answers in your voice', 'Booking and enquiry capture straight into your records', 'Automatic confirmations and reminders', 'A clear handover to a person when the case is unusual', 'Repeat tasks automated, such as reports and follow-ups'],
    logic: [['Automate the routine, hand over the exception', 'Repeat decisions run on their own. Anything unusual goes to a person with the context.'], ['Grounded in your facts', 'The assistant answers from your prices, hours and rules, not from guesses.'], ['You stay in control', 'You decide what it may do on its own and what always needs a person.']],
    img: 'chat-phone', phone: true, alt: 'Sample WhatsApp assistant booking a table for four and notifying the staff',
    faq: [['Will it replace my staff?', 'No. It handles the repeat questions so your staff can spend time on the cases that need a person.'], ['Does it work on WhatsApp?', 'Yes. Customers keep using the app they already use.'], ['What if it does not know the answer?', 'It hands the conversation to your team instead of guessing.']],
  },
  {
    slug: 'customer-retention', key: 'ret', hook: 'Your best customers already know you. When did you last hear from them?', name: 'Customer retention', need: 'A customer retention system',
    title: 'Customer retention: renewals, win-back and review requests on autopilot | Viyaan',
    description: 'Retention systems for small businesses: renewal reminders, win-back messages and review requests go out on their own, so a one-time customer becomes a regular. Free prototype in 7 days.',
    h1: ['Customers who', 'come back.'],
    lead: 'It is cheaper to keep a customer than to find a new one. Renewal reminders, win-back messages and review requests go out on their own, so a one-time customer becomes a regular.',
    forWho: ['Gyms, studios and classes with renewals', 'Salons and clinics with repeat visits', 'Any business that depends on regulars'],
    gets: ['Renewal reminders before a plan or membership ends', 'Win-back messages to customers who have gone quiet', 'Review requests after a good visit', 'A simple view of who is due, who renewed and who lapsed', 'Loyalty offers that follow your rules'],
    logic: [['Built on one customer record', 'Reminders use the same record as your bookings and bills, so they are always accurate.'], ['Timing by rule', 'We set when each message goes out, for example 7, 3 and 1 day before a renewal.'], ['Nothing spammy', 'Customers can stop messages at any time, and only people who agreed are contacted.']],
    img: 'retention-desktop', alt: 'Sample retention dashboard: renewals due with reminders sent, and the share of customers who returned',
    faq: [['Which messages go out?', 'Renewal reminders, win-back offers and review requests, each on timing you choose.'], ['Is it only for gyms?', 'No. Any business with repeat customers can use it, including salons, clinics and classes.'], ['Can customers opt out?', 'Yes. They can stop messages at any time.']],
  },
];

export const bySlug = (s: string) => SERVICES.find((x) => x.slug === s);
