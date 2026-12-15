// Single source for copy that appears in more than one place.
// `plain` is the original, confirmed copy. `tech` is engineer-facing and
// DRAFTED (Anish to confirm before launch); both are always visible in the service picker.

export const EMAIL = 'hello@picabord.com';

export const services = [
  {
    id: 'websites',
    name: 'Websites',
    need: 'Your website is hard to update',
    plain: 'Designed, built, hosted and handed over to you.',
    tech: 'Fast, responsive build with an editor your team can use. Hosting, domain and backups handled; source handed over.',
  },
  {
    id: 'erp',
    name: 'ERP systems',
    need: 'Orders, stock and billing sit in separate places',
    plain: 'One system for orders, stock, billing and accounts.',
    tech: 'Orders, inventory, billing and accounts on one shared database, with role-based access, reports and exports.',
  },
  {
    id: 'crm',
    name: 'CRM systems',
    need: 'Customer details and follow-ups get scattered',
    plain: 'One record for customers, enquiries and follow-ups.',
    tech: 'A single customer record with enquiry history, follow-up reminders and an owner for every lead.',
  },
  {
    id: 'automation',
    name: 'Automation as a service',
    need: 'Your team repeats data entry and reporting',
    plain: 'Data entry, documents, reports and notifications, run for a monthly fee.',
    tech: 'Scheduled and event-driven jobs for data entry, document generation, reports and notifications. Monitored, billed monthly.',
  },
  {
    id: 'custom',
    name: 'Custom software',
    need: 'Your process does not fit existing software',
    plain: 'Built around how your team works.',
    tech: 'Requirements-first build modelled on your workflow, integrated with the tools you already use. You own the repository.',
  },
  {
    id: 'results',
    name: 'Results as a service',
    need: 'You want to pay for a defined outcome',
    plain: 'Payment for an outcome agreed in writing first.',
    tech: 'Outcome and acceptance criteria written down first. Payment is tied to delivery of that outcome.',
  },
] as const;

export const steps = [
  { name: 'Talk', plain: 'A short call or message is enough to start. You describe the work; we ask questions.', out: 'A shared brief of the problem' },
  { name: 'Plan', plain: 'Scope, deliverables, fixed price and timeline go in writing before work starts.', out: 'Written scope, fixed price, timeline' },
  { name: 'Build', plain: 'We show progress early. The engineer who writes the code answers your questions.', out: 'Working builds shown early' },
  { name: 'Support', plain: 'After launch, we can maintain, back up and improve the system on a monthly arrangement you can stop.', out: 'Maintained, backed-up system. Stop any time' },
] as const;

export const faqs = [
  { q: 'What does the work cost?', a: 'The price is fixed in writing before work starts, with the deliverables listed. There is no hourly meter or surprise line item.' },
  { q: 'How long does the work take?', a: 'A website usually takes weeks. An ERP or CRM system usually takes months. The timeline is in the written plan before work starts.' },
  { q: 'Who owns the code and data?', a: 'You do, from day one. That includes the code, the system and the data.' },
  { q: 'What happens after launch?', a: 'We can maintain, back up and improve the system. Support is a monthly arrangement you can stop while keeping the whole system.' },
  { q: 'Do I need to understand the technical side?', a: 'No. Describe the problem in everyday language. The engineer who replies will ask the questions that matter.' },
  { q: 'Where are you based?', a: 'Chennai, Tamil Nadu, India.' },
] as const;

export const promises = [
  { t: 'Fixed price', d: 'Scope and price in writing before work starts.' },
  { t: 'Yours from day one', d: 'Code, system and data are yours from day one.' },
  { t: 'Direct line', d: 'The engineer who replies plans and builds.' },
  { t: '48-hour reply', d: 'Every enquiry gets an answer within 48 hours.' },
] as const;

export const clauses = [
  { n: '1', t: 'Fixed price', d: 'Scope, deliverables and price in writing before work starts.' },
  { n: '2', t: 'Your code and data', d: 'You own the code, system and data from day one.' },
  { n: '3', t: 'Support you can stop', d: 'End the monthly arrangement and keep the system.' },
] as const;

export const NAV = [
  ['services', 'Services'],
  ['process', 'How we work'],
  ['terms', 'Terms'],
  ['questions', 'Questions'],
] as const;
