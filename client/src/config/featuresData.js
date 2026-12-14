import { BarChart3, BellRing, CalendarClock, Map as MapIcon } from 'lucide-react';
import { HOME_IMAGES } from './homeImages';

/**
 * Platform ke 4 core features ka poora content.
 * Home (stack cards), Features page aur har feature ka detail page, teeno yahin se parhte hain.
 */
export const FEATURES = [
  {
    slug: 'live-booth-mapping',
    icon: MapIcon,
    title: 'Live Booth Mapping',
    heroTitle: 'See every booth,',
    heroAccent: 'in real time.',
    desc: 'See every booth as Available, Reserved or Booked, and pick yours straight from the floor plan.',
    points: ['Real-time availability', 'Choose a booth in two clicks', 'Instant organizer approval'],
    image: HOME_IMAGES.featureBooths,
    intro:
      'Live Booth Mapping turns the exhibition floor into an interactive plan. Every booth shows its status, size and power specification, so exhibitors choose with confidence and organizers see the whole hall at a glance.',
    problem:
      'Booth sales usually run on emailed PDFs and spreadsheets. Availability goes stale, two companies ask for the same stand, and nobody is sure which spaces are really taken.',
    solution:
      'One shared floor plan is the single source of truth. When an exhibitor holds a booth it changes for everyone straight away, and the organizer approves or releases it from the same view.',
    steps: [
      { title: 'Browse the hall', desc: 'Open the floor plan of an expo and see every booth coloured by its current status.' },
      { title: 'Inspect a booth', desc: 'Click any booth for its size, power rating, position in the hall and starting price.' },
      { title: 'Place a hold', desc: 'Exhibitors reserve an available booth with one click. It now shows as Reserved to everyone.' },
      { title: 'Get approved', desc: 'The organizer reviews the application. Once confirmed, the booth becomes Booked.' },
    ],
    capabilities: [
      { title: 'Three clear states', desc: 'Available, Reserved and Booked, so nobody has to guess what is still open.' },
      { title: 'Booth specifications', desc: 'Size and power rating are shown on the booth itself, before you commit.' },
      { title: 'Click through to exhibitors', desc: 'Booked booths link straight to the company profile and products.' },
      { title: 'One plan for every portal', desc: 'Attendees, exhibitors and organizers all look at the same live floor plan.' },
      { title: 'Organizer allocation', desc: 'Approve, reject or release booths without leaving the plan.' },
      { title: 'Find by booth number', desc: 'Delegates can locate an exhibitor by booth ID and plan their route.' },
    ],
    roles: [
      { role: 'Attendees', desc: 'Find exhibitors by booth number and plan a route through the hall before arriving.' },
      { role: 'Exhibitors', desc: 'Compare booths by size and position, then hold the one that fits your brand.' },
      { role: 'Organizers', desc: 'Allocate and release space from one view and avoid double bookings.' },
    ],
    live: { to: '/events#floor-plan', label: 'Open the live floor plan' },
    faqs: [
      {
        q: 'What do Available, Reserved and Booked mean?',
        a: 'Available booths are open to hold. Reserved means an exhibitor has placed a hold and the organizer is reviewing it. Booked means the application has been approved and the booth is confirmed.',
      },
      {
        q: 'Can two exhibitors reserve the same booth?',
        a: 'No. As soon as one company holds a booth it shows as Reserved for everyone else, so double bookings cannot happen.',
      },
      {
        q: 'How much does a booth cost?',
        a: 'Starting rates per expo are $2,600 for a Standard 3 × 3 m stand, $4,200 for a Corner 6 × 3 m stand and $6,800 for a Premium 6 × 6 m island. Pavilions are quoted individually.',
      },
      {
        q: 'Can attendees use the floor plan too?',
        a: 'Yes. The floor plan is public. Delegates can browse the hall and open an exhibitor profile from any booked booth.',
      },
    ],
  },
  {
    slug: 'multi-track-scheduling',
    icon: CalendarClock,
    title: 'Multi-Track Scheduling',
    heroTitle: 'One programme,',
    heroAccent: 'every track.',
    desc: 'Assign speakers, topics, rooms and time slots, and let delegates build their own agenda.',
    points: ['Keynotes, workshops and panels', 'Room and speaker conflicts flagged', 'Personal schedules for attendees'],
    image: HOME_IMAGES.featureSchedule,
    intro:
      'Multi-Track Scheduling organizes keynotes, workshops and panels across rooms and time slots in a single programme. Delegates build a personal agenda, and organizers keep every speaker, room and slot in sync.',
    problem:
      'Parallel tracks are hard to coordinate. A speaker ends up double-booked, a room changes late, and attendees have no easy way to decide what to attend.',
    solution:
      'Every session carries its speaker, topic, room and time slot. Attendees reserve seats and bookmark sessions, while organizers edit the whole programme from one place.',
    steps: [
      { title: 'Build the programme', desc: 'Organizers add sessions with a type, topic, speaker, room and time slot.' },
      { title: 'Publish by day', desc: 'The agenda appears on the expo page, grouped by day and easy to scan.' },
      { title: 'Reserve or bookmark', desc: 'Delegates reserve a seat for what they will attend and bookmark the rest for later.' },
      { title: 'Adjust as needed', desc: 'Changes update the programme everywhere, so attendees always see the latest version.' },
    ],
    capabilities: [
      { title: 'Keynotes, workshops, panels', desc: 'Different session types with their own filters and labels.' },
      { title: 'Day-by-day agenda', desc: 'A clean programme grouped by day with time slots and locations.' },
      { title: 'Seat reservations', desc: 'Delegates secure a place in the sessions that matter to them.' },
      { title: 'Bookmarks', desc: 'Save sessions for later and filter the schedule to only those.' },
      { title: 'Speaker and room details', desc: 'Every session shows who is speaking and where it takes place.' },
      { title: 'Search and filters', desc: 'Find sessions by title, speaker, topic or type in seconds.' },
    ],
    roles: [
      { role: 'Attendees', desc: 'Build a personal agenda, reserve seats and never lose track of where to be next.' },
      { role: 'Exhibitors', desc: 'See the programme around your booth and time your demos and meetings.' },
      { role: 'Organizers', desc: 'Schedule speakers, rooms and slots in one place and publish changes instantly.' },
    ],
    live: { to: '/events#schedule', label: 'Open the live schedule' },
    faqs: [
      {
        q: 'How do I save a session without reserving a seat?',
        a: 'Use the bookmark button on any session. Bookmarked sessions can be filtered in the schedule so you can decide later.',
      },
      {
        q: 'Do I need to register for the expo first?',
        a: 'Register for the expo to receive your delegate pass, then reserve seats for the sessions you want to attend.',
      },
      {
        q: 'Can I change my mind after reserving a seat?',
        a: 'Yes. Tap the same button again to release the seat so another delegate can take it.',
      },
      {
        q: 'Who can edit the programme?',
        a: 'Organizers manage sessions, speakers and time slots from the organizer portal. Delegates and exhibitors have a read and reserve view.',
      },
    ],
  },
  {
    slug: 'expo-analytics',
    icon: BarChart3,
    title: 'Expo Analytics',
    heroTitle: 'Know how the show',
    heroAccent: 'is performing.',
    desc: 'Track booth traffic, session fill rates and attendee engagement while the show is still running.',
    points: ['Live footfall and engagement', 'Session fill rates', 'Exportable reports for sponsors'],
    image: HOME_IMAGES.featureAnalytics,
    intro:
      'Expo Analytics gives organizers a live view of how the show is performing: booth traffic, session fill rates and attendee engagement, while there is still time to act on them.',
    problem:
      'Most teams only learn what worked in a report weeks after the event, when it is too late to move a session or help a quiet hall.',
    solution:
      'Key numbers are gathered in the organizer portal and update as activity happens, then can be shared as clear summaries with sponsors and exhibitors.',
    steps: [
      { title: 'Collect', desc: 'Registrations, reservations and applications feed the dashboard automatically.' },
      { title: 'Monitor', desc: 'Watch footfall, session fill rates and engagement as the show runs.' },
      { title: 'Act', desc: 'Spot a quiet session or a busy hall and respond while the event is still live.' },
      { title: 'Report', desc: 'Share clear, sponsor-ready summaries once the doors close.' },
    ],
    capabilities: [
      { title: 'Live footfall', desc: 'See how busy halls and booths are during the show.' },
      { title: 'Session fill rates', desc: 'Know which sessions are full and which still have space.' },
      { title: 'Engagement overview', desc: 'Understand how delegates interact with sessions and exhibitors.' },
      { title: 'Application pipeline', desc: 'Track exhibitor applications from pending to approved.' },
      { title: 'Exportable reports', desc: 'Turn the numbers into summaries for sponsors and partners.' },
      { title: 'Per-expo view', desc: 'Compare performance across the expos you run.' },
    ],
    roles: [
      { role: 'Attendees', desc: 'Benefit from better-run shows: fuller sessions, shorter queues and a smoother day.' },
      { role: 'Exhibitors', desc: 'Follow your application status and booth inquiries from the exhibitor hub.' },
      { role: 'Organizers', desc: 'Make decisions on live numbers and prove value to sponsors with clear reports.' },
    ],
    live: { to: '/dashboard/admin', label: 'Open the organizer portal' },
    faqs: [
      {
        q: 'Who can see the analytics?',
        a: 'The full dashboard is part of the organizer portal. Organizers can then share exported summaries with sponsors and partners.',
      },
      {
        q: 'How often do the numbers update?',
        a: 'Figures refresh as registrations, reservations and applications change, so you are not waiting for an end-of-event report.',
      },
      {
        q: 'What can exhibitors see about their own booth?',
        a: 'Exhibitors follow their application status and incoming inquiries in the exhibitor hub.',
      },
      {
        q: 'Can I export the data?',
        a: 'Yes. Summaries are designed to be exported as sponsor-ready reports once the show closes.',
      },
    ],
  },
  {
    slug: 'smart-reminders',
    icon: BellRing,
    title: 'Smart Reminders',
    heroTitle: 'The right update,',
    heroAccent: 'at the right time.',
    desc: 'Approvals, session starts and exhibitor inquiries reach the right person at the right moment.',
    points: ['Approval and status alerts', 'Session start reminders', 'Inquiry notifications for exhibitors'],
    image: HOME_IMAGES.featureAlerts,
    intro:
      'Smart Reminders make sure the right person hears about the right thing at the right time: a session about to start, an application decision, a booth that has opened up, or a new inquiry from a buyer.',
    problem:
      'Important updates get buried in email threads, and delegates miss the sessions they reserved because nothing reminded them.',
    solution:
      'A built-in notification centre collects updates by type, highlights what is unread and lets you clear everything in one click.',
    steps: [
      { title: 'Something happens', desc: 'A booth opens, an application is approved or a session is about to begin.' },
      { title: 'A notification appears', desc: 'It shows up in the bell with an icon, a clear title and the time.' },
      { title: 'You review it', desc: 'Unread items are highlighted, and you can switch between All and Unread.' },
      { title: 'You clear it', desc: 'Mark everything as read in one click and keep your inbox at zero.' },
    ],
    capabilities: [
      { title: 'Session reminders', desc: 'Be told before a reserved keynote or workshop starts.' },
      { title: 'Application alerts', desc: 'Know the moment an exhibitor application is reviewed.' },
      { title: 'Booth updates', desc: 'Hear when a booth you were watching becomes available.' },
      { title: 'Inquiry notices', desc: 'Exhibitors are alerted to new messages from buyers.' },
      { title: 'Unread badge and filters', desc: 'A clear count on the bell and an Unread view for quick triage.' },
      { title: 'One-click clear', desc: 'Mark all as read when you are done.' },
    ],
    roles: [
      { role: 'Attendees', desc: 'Get reminded about the sessions you reserved and updates to your registrations.' },
      { role: 'Exhibitors', desc: 'See application decisions and buyer inquiries as soon as they arrive.' },
      { role: 'Organizers', desc: 'Be alerted to new applications that need review.' },
    ],
    live: { to: '/events#schedule', label: 'Reserve a session to see one' },
    faqs: [
      {
        q: 'Where do I see my reminders?',
        a: 'Open the bell icon in the top navigation. Unread items are highlighted and the badge shows how many are waiting.',
      },
      {
        q: 'What triggers a notification?',
        a: 'Registering for an expo, reserving a session, booth holds, new applications, decisions on applications and incoming inquiries.',
      },
      {
        q: 'Will I also get an email?',
        a: 'In this version reminders appear inside the platform. Email delivery can be connected when the backend is added.',
      },
      {
        q: 'How do I clear them?',
        a: 'Use Mark all read in the notification panel. Closing the panel after viewing also marks items as read.',
      },
    ],
  },
];

export const getFeature = (slug) => FEATURES.find((f) => f.slug === slug);

// Home aur Features page ke liye aam sawalat
export const GENERAL_FAQS = [
  {
    label: 'General',
    items: [
      {
        q: 'What is EventSphere?',
        a: 'EventSphere is a platform for running international trade shows and exhibitions. It brings the floor plan, exhibitor directory, schedule, registrations and analytics together in one place.',
      },
      {
        q: 'Who is it for?',
        a: 'Three groups: delegates who attend shows, exhibitors who take a booth, and organizers who run the event. Each has its own portal on the same live data.',
      },
      {
        q: 'Do I need an account to browse?',
        a: 'No. Events, exhibitors and floor plans are public. You only need an account to register for an expo, reserve seats or apply for a booth.',
      },
      {
        q: 'Does it work on mobile?',
        a: 'Yes. The public site is responsive and works in any modern browser on phones, tablets and desktops.',
      },
    ],
  },
  {
    label: 'Attendees',
    items: [
      {
        q: 'How do I register for an expo?',
        a: 'Open the expo page and press Register now. Your delegate pass is issued instantly and appears in your account.',
      },
      {
        q: 'Can I plan my own schedule?',
        a: 'Yes. Reserve seats in the sessions you want and bookmark others for later. Reminders keep you on time.',
      },
      {
        q: 'How do I contact an exhibitor?',
        a: 'Open any exhibitor profile and send a meeting request or product inquiry straight from the page.',
      },
    ],
  },
  {
    label: 'Exhibitors',
    items: [
      {
        q: 'How do I book a booth?',
        a: 'Create an exhibitor account, choose your target expo and pick an available booth on the floor plan. The organizer then reviews your application.',
      },
      {
        q: 'What are the booth sizes and prices?',
        a: 'Standard 3 × 3 m from $2,600, Corner 6 × 3 m from $4,200 and Premium 6 × 6 m island from $6,800 per expo. Pavilions are quoted individually.',
      },
      {
        q: 'Can I manage my booth team?',
        a: 'Yes. The exhibitor hub lets you maintain your company profile, products, documents and booth staff.',
      },
    ],
  },
  {
    label: 'Organizers',
    items: [
      {
        q: 'What can organizers do?',
        a: 'Create expos, approve or reject applications, allocate booths, publish multi-track schedules and follow live analytics.',
      },
      {
        q: 'Can I run several expos at once?',
        a: 'Yes. Each expo has its own floor plan, programme, exhibitors and numbers, managed from the same portal.',
      },
      {
        q: 'How do I get started?',
        a: 'Create an organizer account from Get Started, or get in touch and we will walk you through the portal.',
      },
    ],
  },
];