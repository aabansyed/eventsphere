

















import { BarChart3, BellRing, CalendarClock, Map as MapIcon } from 'lucide-react';
import { HOME_IMAGES } from './homeImages';

export const FEATURES = [
  {
    slug: 'live-booth-mapping',
    icon: MapIcon,
    title: 'Live Booth Map',
    desc: 'See which booths are free, reserved or booked, and choose yours right from the floor plan.',
    points: ['Live booth status', 'Pick a booth in two clicks', 'Organizer confirms it'],
    image: HOME_IMAGES.featureBooths,
  },
  {
    slug: 'multi-track-scheduling',
    icon: CalendarClock,
    title: 'Session Schedule',
    desc: 'Browse keynotes, workshops and panels day by day, then reserve a seat or bookmark them for later.',
    points: ['Keynotes, workshops and panels', 'Reserve a seat or bookmark', 'Speaker and room shown'],
    image: HOME_IMAGES.featureSchedule,
  },
  {
    slug: 'expo-analytics',
    icon: BarChart3,
    title: 'Live Numbers',
    desc: 'Organizers follow visitors, session seats and exhibitor applications on one dashboard while the show runs.',
    points: ['Visitor and booth numbers', 'Session seats filled', 'Application status at a glance'],
    image: HOME_IMAGES.featureAnalytics,
  },
  {
    slug: 'smart-reminders',
    icon: BellRing,
    title: 'Notifications',
    desc: 'Get a heads-up when an application is reviewed, a session is about to start or a new message arrives.',
    points: ['Application updates', 'Session reminders', 'New message alerts'],
    image: HOME_IMAGES.featureAlerts,
  },
];

export const GENERAL_FAQS = [
  {
    label: 'General',
    items: [
      { q: 'What is EventSphere?', a: 'EventSphere is a website for running trade shows and expos. You can browse events, explore the venue, plan sessions and, if you are a company, apply to exhibit.' },
      { q: 'Do I need an account to browse?', a: 'No. Events, the schedule, the floor plan and the virtual tour are open to everyone. You only need an account to register for an expo, reserve a session seat or apply as an exhibitor.' },
      { q: 'How do I sign up?', a: 'Press Get Started and choose Attendee or Exhibitor. Attendees only need a name, email and password. Exhibitors fill in a few company details as well.' },
      { q: 'Can I sign up as an organizer?', a: 'No. Organizer access is given by an existing organizer from the organizer portal, so it cannot be created from the public sign-up.' },
    ],
  },
  {
    label: 'Attendees',
    items: [
      { q: 'How do I register for an expo?', a: 'Sign in, open the expo page and press Register now. Your pass is issued straight away.' },
      { q: 'Can I plan my own schedule?', a: 'Yes. Reserve a seat in the sessions you want to attend and bookmark the others to decide later.' },
    ],
  },
  {
    label: 'Exhibitors',
    items: [
      { q: 'How do I become an exhibitor?', a: 'Press Become an Exhibitor, fill in your company details and upload your company registration document. The organizer reviews your request before a booth is confirmed.' },
      { q: 'How do I get a booth?', a: 'Pick an available booth on the floor plan for your target expo. It shows as Reserved until the organizer approves it, then it becomes Booked.' },
      { q: 'How much does a booth cost?', a: 'Booths start at $2,600 for a Standard 3 × 3 m stand, $4,200 for a Corner 6 × 3 m stand and $6,800 for a Premium 6 × 6 m island, per expo.' },
    ],
  },
  {
    label: 'Organizers',
    items: [
      { q: 'What can organizers do?', a: 'Create expos, review exhibitor applications, allocate booths, build the session schedule, follow live numbers and assign roles to users.' },
      { q: 'How does someone become an organizer?', a: 'An existing organizer opens the users list in the organizer portal and changes that person’s role.' },
    ],
  },
];