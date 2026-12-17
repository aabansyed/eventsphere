import { ClipboardCheck, Map as MapIcon, MessageSquare, Ticket } from 'lucide-react';
import { HOME_IMAGES } from './homeImages';

export const FEATURES = [
  {
    slug: 'exhibition-booking',
    tagline: 'One form turns an idea into a booked place on the floor.',
    details: [
      {
        title: 'Workshop or event, free or paid',
        text: 'Start by telling the organizer what you want to run. Pick a topic from the industry list or write your own, explain it in your own words and attach the official poster visitors will see.',
        facts: ['Two formats: Workshop or Event', 'Free entry, or a paid ticket up to $10,000', 'Description of at least 10 words', 'Poster in JPG, PNG or WEBP, up to 5 MB'],
        mock: { label: 'Your proposal', rows: [['Topic', 'Industrial & Robotics'], ['Format', 'Workshop'], ['Entry', 'Paid · $49'], ['Poster', 'Attached']] },
      },
      {
        title: 'Booth, date and time together',
        text: 'The three choices unlock one after another, so you only ever see combinations that can actually be booked. Choose a booth, then one of the coming days, then a free time slot.',
        facts: ['Only available booths are listed', 'Dates from the next 14 days', 'Four fixed slots between 9:00 AM and 5:30 PM', '50 to 1,000 seats per show'],
        mock: { label: 'Your space', rows: [['Booth', 'A2 · Floor 1'], ['Date', 'Sat, Dec 19'], ['Slot', '11:00 AM – 12:30 PM'], ['Seats', '200']] },
      },
      {
        title: 'No double booking',
        text: 'The moment you send a request the booth is held for you. Other exhibitors cannot pick it while the organizer is deciding, and if the request is rejected it opens up again.',
        facts: ['Booth shows as Reserved while pending', 'A taken slot is never offered twice', 'Rejected requests release the booth', 'The form checks availability again when you send it'],
        mock: { label: 'Booth A2', rows: [['Status', 'Reserved'], ['Held for', 'Your company'], ['Request', 'Pending review'], ['Others', 'Cannot select']] },
      },
    ],
    icon: MapIcon,
    title: 'Claim Your Slot',
    desc: 'Exhibitors pick a booth, a date and a time slot, then send their workshop or event in one short form.',
    points: ['Workshop or event, free or paid', 'Booth, date and time together', 'No double booking'],
    image: HOME_IMAGES.featureBooths,
    steps: [
      { title: 'Open your portal', desc: 'Sign in as an approved exhibitor and press Register Exhibition.' },
      { title: 'Describe your show', desc: 'Choose a topic, write a short description and mark it free or paid.' },
      { title: 'Pick your space', desc: 'Select an available booth, a date and one of the fixed time slots.' },
      { title: 'Send it', desc: 'The request goes straight to the organizer and the booth is held for you.' },
    ],
  },
  {
    slug: 'organizer-approval',
    tagline: 'Nothing reaches visitors until an organizer has looked at it.',
    details: [
      {
        title: 'Accept or reject with one action',
        text: 'Every request arrives on one page with its company, topic, fee, seats, booth and schedule. Opening it shows the full description and the poster before any decision is made.',
        facts: ['Filter by Pending, Approved or Rejected', 'Full details and poster in one view', 'A decision is made only once', 'The exhibitor is notified either way'],
        mock: { label: 'Exhibition request', rows: [['Company', 'Vanguard Robotics'], ['Seats', '200'], ['Poster', 'Ready to view'], ['Decision', 'Approve / Reject']] },
      },
      {
        title: 'Published automatically',
        text: 'Approval is the publishing step. The show appears on the Events page with what the exhibitor submitted, so nobody types the same details a second time.',
        facts: ['Title, description and poster carried over', 'Date, time slot and booth shown', 'Seat count and ticket price set from the request', 'Visitors can register straight away'],
        mock: { label: 'Events page', rows: [['Show', 'Cobot workshop'], ['Status', 'Live'], ['Seats left', '200'], ['Entry', '$49']] },
      },
      {
        title: 'Finished shows clear themselves',
        text: 'When the time slot ends, the show is taken off the list without anyone deleting it. Its booth and slot become free for the next booking.',
        facts: ['Based on the show date and slot end time', 'No manual clean-up', 'Booth returns to the floor plan', 'The schedule only shows what is still ahead'],
        mock: { label: 'After the show', rows: [['Slot ended', '12:30 PM'], ['Listing', 'Removed'], ['Booth A2', 'Available'], ['Slot', 'Open again']] },
      },
    ],
    icon: ClipboardCheck,
    title: 'Approved, Then Live',
    desc: 'The organizer reviews every request. Once approved, the show appears on the Events page by itself.',
    points: ['Accept or reject with one action', 'Published automatically', 'Finished shows clear themselves'],
    image: HOME_IMAGES.featureSchedule,
    steps: [
      { title: 'Request arrives', desc: 'It lands under Exhibition Request in the organizer portal.' },
      { title: 'Review', desc: 'The organizer opens the details and approves or rejects it.' },
      { title: 'Goes live', desc: 'An approved show is listed on the Events page with its date, time and booth.' },
      { title: 'Wraps up', desc: 'When the time slot ends, it leaves the list and the booth and slot are free again.' },
    ],
  },
  {
    slug: 'visitor-pass',
    tagline: 'One press to register, and everything you need is kept for you.',
    details: [
      {
        title: 'Pass with QR code by email',
        text: 'After you register, a thank-you message is sent to your account email with your pass ID, the event details and a QR code to show at the entrance.',
        facts: ['Sent to the email you signed in with', 'Includes pass ID and QR code', 'Event name, date and venue in the message', 'The page tells you whether it was sent'],
        mock: { label: 'Your inbox', rows: [['From', 'EventSphere'], ['Subject', 'Your event pass'], ['Pass', 'ID and QR code'], ['Status', 'Delivered']] },
      },
      {
        title: 'Listed as Registered in bookmarks',
        text: 'Open the bookmark icon to find your events. Shows you hold a pass for sit under Registered, separate from the ones you only saved for later.',
        facts: ['Registered and Saved are separate groups', 'Added the moment you register', 'One press opens the event page', 'No duplicate registrations'],
        mock: { label: 'Bookmarks', rows: [['Registered', 'Cobot workshop'], ['Registered', 'Fintech expo'], ['Saved', 'Health summit'], ['Open', 'One press']] },
      },
      {
        title: 'Cancel any time',
        text: 'Plans change. Cancel from the event page and your seat goes back to the pool. For a paid event, the amount returns to your wallet balance.',
        facts: ['Cancel from the event page', 'Paid passes are refunded to your wallet', 'The seat opens for someone else', 'A notification confirms it'],
        mock: { label: 'Cancellation', rows: [['Pass', 'Cancelled'], ['Refund', '$49 to wallet'], ['Seat', 'Released'], ['Notice', 'Sent']] },
      },
    ],
    icon: Ticket,
    title: 'Your Pass, Delivered',
    desc: 'Register for a show and your pass reaches your inbox, while the event is saved under your bookmarks.',
    points: ['Pass with QR code by email', 'Listed as Registered in bookmarks', 'Cancel any time'],
    image: HOME_IMAGES.featureAnalytics,
    steps: [
      { title: 'Find a show', desc: 'Browse the Events page and open the one you like.' },
      { title: 'Register', desc: 'Sign in and press Register now. Paid passes use your wallet balance.' },
      { title: 'Check your inbox', desc: 'A thank-you email arrives with your pass ID and QR code.' },
      { title: 'Keep track', desc: 'Open the bookmark icon to see every event you are registered for.' },
    ],
  },
  {
    slug: 'direct-line',
    tagline: 'Questions and updates stay with the show instead of getting lost.',
    details: [
      {
        title: 'Organizer and exhibitor chat',
        text: 'Exhibitors write to the organizer desk from their portal, and the organizer answers from the Messages page. Both sides see the same conversation.',
        facts: ['One thread for each exhibitor', 'Delivered and Seen marks', 'Unread count in the sidebar', 'Sending limit to stop spam'],
        mock: { label: 'Organizer desk', rows: [['You', 'Can we get extra power?'], ['Desk', 'Yes, noted for A2.'], ['Seen', '✓✓'], ['Unread', '0']] },
      },
      {
        title: 'Status notifications',
        text: 'The bell collects what changed, so nobody has to keep checking each page to find out whether something happened.',
        facts: ['Exhibition submitted', 'Approved or rejected', 'Registration and cancellation', 'Account and password changes'],
        mock: { label: 'Notifications', rows: [['New', 'Exhibition approved'], ['New', 'Message received'], ['Earlier', 'Request submitted'], ['Earlier', 'Signed in']] },
      },
      {
        title: 'Contact form replies',
        text: 'Visitors without an account use the Contact page. They receive a thank-you email, and the message lands in Contact Leads for the organizer to answer.',
        facts: ['No sign-in needed', 'Thank-you email with a 24 hour response time', 'Organizer can read, delete and reply', 'Replies open in Gmail'],
        mock: { label: 'Contact lead', rows: [['From', 'Website visitor'], ['Auto reply', 'Sent'], ['Status', 'Unread'], ['Action', 'Reply in Gmail']] },
      },
    ],
    icon: MessageSquare,
    title: 'Direct Line',
    desc: 'Organizers and exhibitors talk inside the platform, and notifications keep everyone up to date.',
    points: ['Organizer and exhibitor chat', 'Status notifications', 'Contact form replies'],
    image: HOME_IMAGES.featureAlerts,
    steps: [
      { title: 'Ask', desc: 'Exhibitors message the organizer from their portal.' },
      { title: 'Answer', desc: 'The organizer replies from the Messages page.' },
      { title: 'Stay informed', desc: 'The bell shows approvals, registrations and new messages.' },
      { title: 'Not signed up yet?', desc: 'Use the Contact page and the team responds within 24 hours.' },
    ],
  },
];

export const GENERAL_FAQS = [
  {
    label: 'General',
    items: [
      { q: 'What is EventSphere?', a: 'EventSphere is a website for running trade shows and expos. You can browse events, explore the venue, register for a pass and, if you are a company, apply to exhibit.' },
      { q: 'Do I need an account to browse?', a: 'No. Events and the virtual tour are open to everyone. You only need an account to register for an event or apply as an exhibitor.' },
      { q: 'How do I sign up?', a: 'Press Get Started and choose Attendee or Exhibitor. Attendees only need a name, email and password. Exhibitors fill in a few company details as well.' },
      { q: 'Can I sign up as an organizer?', a: 'No. Organizer access is given by an existing organizer from the organizer portal, so it cannot be created from the public sign-up.' },
    ],
  },
  {
    label: 'Attendees',
    items: [
      { q: 'How do I register for an expo?', a: 'Sign in, open the event page and press Register now. Your pass is issued straight away and sent to your email.' },
      { q: 'Where do I find my registered events?', a: 'Press the bookmark icon at the top. Events you registered for are listed under Registered, and your pass is emailed to you.' },
    ],
  },
  {
    label: 'Exhibitors',
    items: [
      { q: 'How do I become an exhibitor?', a: 'Press Become an Exhibitor, fill in your company details and upload your company registration document. The organizer reviews your request before a booth is confirmed.' },
      { q: 'How do I get a booth?', a: 'Once your exhibitor account is approved, press Register Exhibition and choose an available booth, date and time slot. The booth shows as Reserved until the organizer approves it.' },
    ],
  },
  {
    label: 'Organizers',
    items: [
      { q: 'What can organizers do?', a: 'Accept or reject exhibitor and exhibition requests, manage exhibitors and attendees, follow finalized events, answer contact messages, chat with exhibitors and view analytics and reports on the dashboard.' },
      { q: 'How does someone become an organizer?', a: 'An existing organizer opens the Attendees page in the organizer portal and changes that person’s role.' },
    ],
  },
];