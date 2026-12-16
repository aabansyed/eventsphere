// Admin portal ke sample "Contact Leads" (Contact page ka form submit hone par asli leads yahin judti hain).
export const INITIAL_CONTACT_LEADS = [
  {
    id: 'lead-seed-1',
    ticketId: 'TKT-2041',
    name: 'Sara Ahmed',
    email: 'sara.ahmed@example.com',
    category: 'Exhibitor Pavilion Inquiry',
    subject: 'Corner booth pricing for the March show',
    message:
      'Hello team, we are a packaging company and would like to know the price of a corner booth and what is included (power, furniture, branding). Please share a brochure.',
    submittedAt: '2026-12-15T10:24:00.000Z',
    status: 'Unread',
  },
  {
    id: 'lead-seed-2',
    ticketId: 'TKT-3317',
    name: 'Omar Farooq',
    email: 'omar.farooq@example.com',
    category: 'Technical Support',
    subject: 'Unable to download my delegate pass',
    message: 'I registered for the FinTech week but the pass QR does not load on my phone. Can you help?',
    submittedAt: '2026-12-14T16:05:00.000Z',
    status: 'Read',
  },
];