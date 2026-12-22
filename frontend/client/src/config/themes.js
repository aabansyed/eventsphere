export const THEMES = {
  midnightLuxe: {
    id: 'midnightLuxe',
    name: 'Midnight Luxe',
    shortLabel: 'Midnight Luxe',
    modeIcon: 'sun',
    badgeText: 'The Future of Events',
    subtitle:
      'EventSphere is the ultimate platform for hosting, managing and experiencing world-class events.',
    heroImage: '/assets/hero-midnight-luxe.png',
    bgBase: '#070709',
    sphereWordColor: 'text-[#D6B064]',
    navUnderline: 'bg-gradient-to-r from-[#F0C86E] to-[#C88E32]',
    badgeClass:
      'bg-[#1B160E]/85 border border-[#E5B85C]/25 text-[#E8C987] shadow-[0_0_20px_rgba(229,184,92,0.08)]',
    badgeDotClass: 'text-[#F0C86E]',
    growAccentClass:
      'bg-gradient-to-r from-[#F3CF7A] via-[#E5B34E] to-[#C98D2B] bg-clip-text text-transparent',
    subtitleColor: 'text-[#B5B0A8]',
    primaryBtnClass:
      'bg-gradient-to-r from-[#F0C86E] via-[#DDA845] to-[#C28628] text-[#110D06] font-semibold shadow-[0_6px_28px_rgba(229,184,92,0.34)] hover:shadow-[0_8px_34px_rgba(229,184,92,0.5)]',
    secondaryBtnClass:
      'bg-white/[0.04] border border-white/20 text-white hover:bg-white/[0.09] hover:border-[#E5B85C]/45',
    statIconColor: 'text-[#E5B85C]',
    statLabelColor: 'text-[#9D978D]',
    cardClass:
      'bg-[#14110D]/72 border border-[#E5B85C]/20 hover:border-[#E5B85C]/50 hover:bg-[#1C1710]/85 shadow-[0_12px_32px_rgba(0,0,0,0.45)]',
    cardIconBoxClass:
      'bg-gradient-to-br from-[#E5B85C]/22 to-[#C28628]/10 border border-[#E5B85C]/30 text-[#F0C86E]',
    toggleRingClass: 'border-[#E5B85C]/25 text-[#F0C86E] hover:border-[#E5B85C]/60',
    accentHex: '#E5B85C',
    sectionAccentBorder: 'border-[#E5B85C]/20',
    sectionCardBg: 'bg-[#100E0B]/85',
  },
  noirModern: {
    id: 'noirModern',
    name: 'Noir Modern',
    shortLabel: 'Noir Modern',
    modeIcon: 'moon',
    badgeText: 'Global Event Platform',
    subtitle:
      'EventSphere brings people, ideas and opportunities together through extraordinary events.',
    heroImage: '/assets/hero-noir-modern.png',
    bgBase: '#040916',
    sphereWordColor: 'text-[#7DB3FF]',
    navUnderline: 'bg-gradient-to-r from-[#45B0FF] to-[#1D63ED]',
    badgeClass:
      'bg-[#0C1B38]/80 border border-[#38BDF8]/25 text-[#A5D3FF] shadow-[0_0_22px_rgba(56,189,248,0.12)]',
    badgeDotClass: 'text-[#38BDF8]',
    growAccentClass:
      'bg-gradient-to-r from-[#58BFFF] via-[#2F93FF] to-[#1C64F2] bg-clip-text text-transparent',
    subtitleColor: 'text-[#A9B8D0]',
    primaryBtnClass:
      'bg-gradient-to-r from-[#3EA3FF] via-[#2479F5] to-[#1558D6] text-white font-semibold shadow-[0_6px_30px_rgba(37,121,245,0.45)] hover:shadow-[0_8px_38px_rgba(56,189,248,0.6)]',
    secondaryBtnClass:
      'bg-white/[0.04] border border-white/20 text-white hover:bg-white/[0.09] hover:border-[#38BDF8]/45',
    statIconColor: 'text-[#3E9FFF]',
    statLabelColor: 'text-[#8FA3C2]',
    cardClass:
      'bg-[#07142C]/72 border border-[#38BDF8]/25 hover:border-[#38BDF8]/55 shadow-[0_14px_38px_rgba(3,10,28,0.65)]',
    cardIconBoxClass:
      'bg-gradient-to-br from-[#38BDF8]/25 to-[#1D63ED]/15 border border-[#38BDF8]/35 text-[#58C4FF]',
    toggleRingClass: 'border-[#38BDF8]/25 text-[#E2EEFF] hover:border-[#38BDF8]/60',
    accentHex: '#38BDF8',
    sectionAccentBorder: 'border-[#38BDF8]/20',
    sectionCardBg: 'bg-[#071126]/85',
  },
};

export const NAV_LINKS = ['Home', 'Events', 'Exhibitors', 'About', 'Features', 'Contact'];

export const HERO_STATS = [
  { id: 'events', value: '500+', label: 'Events Hosted', icon: 'calendar' },
  { id: 'attendees', value: '250K+', label: 'Attendees', icon: 'users' },
  { id: 'countries', value: '50+', label: 'Countries', icon: 'globe' },
];

export const LUXE_FEATURE_CARDS = [
  {
    id: 'leaders',
    title: 'Connect with Industry Leaders',
    icon: 'users',
  },
  {
    id: 'discover',
    title: 'Discover Amazing Events',
    icon: 'calendar',
  },
  {
    id: 'grow',
    title: 'Grow Your Business',
    icon: 'trending',
  },
];
