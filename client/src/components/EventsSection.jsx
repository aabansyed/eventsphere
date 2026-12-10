import { ArrowUpRight, Calendar, MapPin, Users } from 'lucide-react';
import { useEffect, useState } from 'react';

const LOCAL_EVENTS = [
  {
    _id: '1',
    title: 'Global AI & Tech Innovation Summit',
    category: 'Technology',
    date: 'Oct 18–20, 2026',
    location: 'San Francisco & Virtual',
    attendees: '12,500+',
    status: 'Featured',
    description:
      'Connect with industry pioneers shaping enterprise AI, cloud infrastructure, and interactive platforms.',
  },
  {
    _id: '2',
    title: 'World SaaS & Founders Expo',
    category: 'Business',
    date: 'Nov 04–06, 2026',
    location: 'London, UK',
    attendees: '8,400+',
    status: 'Upcoming',
    description:
      'Three days of executive keynotes, exhibitor showcases, and high-growth B2B networking.',
  },
  {
    _id: '3',
    title: 'NextGen Design & Experience Forum',
    category: 'Design',
    date: 'Dec 02–03, 2026',
    location: 'Tokyo, Japan',
    attendees: '5,900+',
    status: 'Live',
    description:
      'Explore spatial interfaces, experiential branding, and digital event production at scale.',
  },
];

export default function EventsSection({ theme, onOpenAuth }) {
  const [events, setEvents] = useState(LOCAL_EVENTS);
  const isLuxe = theme.id === 'midnightLuxe';

  useEffect(() => {
    let active = true;
    fetch('/api/events')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setEvents(data);
        }
      })
      .catch(() => {
        // Fallback silently to local events when Express server is not running
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="events"
      className="relative py-20 px-6 lg:px-12 border-t border-white/10 transition-colors duration-500"
      style={{ backgroundColor: theme.bgBase }}
    >
      <div className="max-w-[1380px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span
              className={`inline-block text-xs font-semibold uppercase tracking-[0.16em] mb-3 ${
                isLuxe ? 'text-[#E5B85C]' : 'text-[#38BDF8]'
              }`}
            >
              Curated Experiences
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Upcoming Flagship Events
            </h2>
          </div>
          <p className={`max-w-md text-sm leading-relaxed ${theme.subtitleColor}`}>
            Discover global summits, exhibitor halls, and hybrid conferences powered by the
            EventSphere MERN platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {events.map((evt) => (
            <article
              key={evt._id}
              className={`group rounded-2xl p-6 border backdrop-blur-md transition-all duration-300 flex flex-col justify-between ${theme.sectionCardBg} ${theme.sectionAccentBorder} hover:-translate-y-1`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      isLuxe
                        ? 'bg-[#E5B85C]/15 text-[#F0C86E] border border-[#E5B85C]/25'
                        : 'bg-[#38BDF8]/15 text-[#78D0FF] border border-[#38BDF8]/25'
                    }`}
                  >
                    {evt.category}
                  </span>
                  <span className="text-xs text-zinc-400 font-medium">{evt.status}</span>
                </div>

                <h3 className="text-xl font-semibold text-white mb-2.5 group-hover:text-white/95">
                  {evt.title}
                </h3>
                <p className={`text-sm leading-relaxed mb-6 ${theme.subtitleColor}`}>
                  {evt.description}
                </p>
              </div>

              <div className="space-y-4 pt-4 border-t border-white/10">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className={`w-3.5 h-3.5 ${theme.statIconColor}`} />
                    {evt.date}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className={`w-3.5 h-3.5 ${theme.statIconColor}`} />
                    {evt.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className={`w-3.5 h-3.5 ${theme.statIconColor}`} />
                    {evt.attendees}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className={`w-full py-2.5 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                    isLuxe
                      ? 'border-[#E5B85C]/30 text-[#F0C86E] hover:bg-[#E5B85C]/10'
                      : 'border-[#38BDF8]/30 text-[#78D0FF] hover:bg-[#38BDF8]/10'
                  }`}
                >
                  <span>Reserve Pass</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
