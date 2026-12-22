import { motion, useScroll, useTransform } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Img from '../../components/common/Img';
import PublicLayout from '../../components/layout/PublicLayout';
import Reveal from '../../components/motion/Reveal';
import SplitText from '../../components/motion/SplitText';
import Avatar from '../../components/common/Avatar';
import { getPrice, priceStatus } from '../../config/seats';
import { EVENT_POSTERS } from '../../config/themeImages';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';

function EventDetailContent({ expo }) {
  const navigate = useNavigate();
  const { theme, themeId } = useTheme();
  const { user, registeredExpoIds, registerForExpo, cancelRegistration, getSeatsLeft, walletBalance, walletCurrency, getPhoto } =
    useAppState();
  const isLuxe = themeId === 'midnightLuxe';
  const accentBg = isLuxe ? 'bg-[#D4AF37]' : 'bg-[#42D6C5]';

  const isRegistered = registeredExpoIds.includes(expo.id);
  const seatsLeft = getSeatsLeft(expo);
  const price = getPrice(expo);
  const fill = expo.seatsTotal ? Math.round(((expo.seatsTotal - seatsLeft) / expo.seatsTotal) * 100) : 0;

  const [error, setError] = useState('');
  const [mailNote, setMailNote] = useState('');
  useEffect(() => {
    setError('');
    setMailNote('');
  }, [expo.id, user?.email]);

  const [busy, setBusy] = useState(false);

  const handleRegister = async () => {
    if (!user) {
      navigate('/signin');
      return;
    }
    setBusy(true);
    const result = await registerForExpo(expo.id);
    setBusy(false);
    setError(result.ok ? '' : result.error);
    if (!result.ok) return;
    // Ticket PDF backend khud email karta hai (jab email configure ho)
    setMailNote(`Your ticket ${result.ticketNo} is ready. Find it under My tickets.`);
  };

  // Hero parallax
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.2]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  return (
    <PublicLayout>
      {/* ───────── HERO ───────── */}
      <section ref={heroRef} className="relative isolate overflow-hidden border-b border-white/10">
        <motion.div style={{ y: imgY, scale: imgScale }} className="absolute inset-0 -z-10" aria-hidden="true">
          <Img src={expo.image} fallback="/images/expo-summit-hall.jpg" alt="" loading="eager" className="h-full w-full object-cover" />
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/60 to-black/30" aria-hidden="true" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/70 to-transparent" aria-hidden="true" />

        <motion.div
          style={{ opacity: contentOpacity }}
          className="mx-auto flex min-h-[640px] max-w-[1380px] flex-col justify-end px-6 pb-14 pt-28 lg:px-12"
        >
          <Reveal y={10}>
            <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-xs text-zinc-300">
              <Link to="/" className="transition hover:text-white">Home</Link>
              <span className="text-zinc-500">/</span>
              <Link to="/events" className="transition hover:text-white">Events</Link>
              <span className="text-zinc-500">/</span>
              <span className="text-white">{expo.title}</span>
            </nav>
          </Reveal>

          <Reveal y={10} delay={0.05}>
            <div className="mb-5 flex flex-wrap items-center gap-4">
              <span className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>
                {expo.category}
              </span>
            </div>
          </Reveal>

          <h1 className="max-w-5xl text-5xl leading-[1.02] tracking-[-0.02em] text-white sm:text-6xl lg:text-8xl">
            <SplitText text={expo.title} delay={0.1} stagger={0.07} />
          </h1>

          {expo.subtitle && (
            <Reveal delay={0.45} y={16}>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-200 sm:text-xl">{expo.subtitle}</p>
            </Reveal>
          )}

          <Reveal delay={0.55} y={16}>
            <dl className="mt-12 grid max-w-4xl grid-cols-2 border-t border-white/25 md:grid-cols-4">
              {[
                               ['Date', expo.date],
                ...(expo.timeSlot ? [['Time', expo.timeSlot]] : []),
                ['Venue', expo.venue],
                ...(expo.city ? [['City', expo.city]] : []),
                ...(expo.type ? [['Type', expo.type]] : []),
                ['Seats', expo.seatsTotal],
              ].map(([k, v]) => (
                <div key={k} className="py-5 pr-6">
                  <dt className="text-[10px] uppercase tracking-[0.22em] text-zinc-400">{k}</dt>
                  <dd className="mt-1.5 text-sm font-medium text-white sm:text-base">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </motion.div>
      </section>

      {/* ───────── BODY ───────── */}
      <section className="px-6 py-16 lg:px-12 lg:py-24">
        <div className="mx-auto grid max-w-[1380px] gap-14 lg:grid-cols-12">
          {/* Main column */}
          <div className="order-2 lg:order-1 lg:col-span-8">
            {/* Overview */}
            <div id="overview" className="scroll-mt-28">
              <Reveal>
                <p className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>Overview</p>
                <p className="font-display mt-5 text-3xl leading-[1.3] text-white sm:text-4xl">{expo.description}</p>
              </Reveal>
            </div>

            {(expo.poster || EVENT_POSTERS[expo.id]) && (
              <Reveal className="mt-14">
                <p className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>Official poster</p>
                <Img
                  src={expo.poster || EVENT_POSTERS[expo.id]}
                  alt={`${expo.title} poster`}
                  className="mt-5 w-full max-w-md rounded-xl border border-white/10"
                />
              </Reveal>
            )}
          </div>

          {/* Sidebar */}
          <aside className="order-1 lg:order-2 lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <Reveal x={30} y={0}>
                <div className={`rounded-xl border p-7 ${theme.cardClass}`}>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-zinc-500">Delegate pass</p>

                  <dl className="mt-4 border-t border-white/10 text-sm">
                    {[
                                          ['Date', expo.date],
                      ...(expo.timeSlot ? [['Time', expo.timeSlot]] : []),
                      ['Venue', expo.venue],
                      ...(expo.city ? [['City', expo.city]] : []),
                      ...(expo.exhibitorName
                        ? [['Hosted by', (
                            <span key="host" className="inline-flex items-center gap-2">
                              <Avatar name={expo.exhibitorName} photo={getPhoto(expo.exhibitorEmail)} className="h-8 w-8 text-[10px]" />
                              {expo.exhibitorName}
                            </span>
                          )]]
                        : []),
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-4 border-b border-white/10 py-3">
                        <dt className="text-zinc-500">{k}</dt>
                        <dd className="text-right text-white">{v}</dd>
                      </div>
                    ))}
                  </dl>

                  {/* Seats */}
                  <div className="mt-6">
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="text-zinc-400">Seats left</span>
                      <span className="text-white">
                        {seatsLeft} / {expo.seatsTotal}
                      </span>
                    </div>
                    <div className="h-[3px] overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        className={`h-full ${accentBg}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${fill}%` }}
                        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-zinc-500">{expo.seatsTotal - seatsLeft} seats booked</p>
                  </div>

                  {/* Status: Free / Paid */}
                  <div className="mt-6 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                    <span className="text-[10px] uppercase tracking-[0.22em] text-zinc-500">Status</span>
                    <span className={`text-sm font-semibold ${price > 0 ? theme.accentTextClass : 'text-emerald-300'}`}>
                      {priceStatus(expo)}
                    </span>
                  </div>
                  {user && price > 0 && (
                    <p className="mt-2 text-right text-xs text-zinc-500">Wallet balance: {walletCurrency === 'USD' || !walletCurrency ? '$' : `${walletCurrency} `}{walletBalance}</p>
                  )}

                  {isRegistered ? (
                    <>
                      <p className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/15 py-3.5 text-sm font-semibold text-emerald-200">
                        <CheckCircle2 className="h-4 w-4" /> You are registered
                      </p>
                      <Link to="/tickets" className="mt-3 block text-center text-xs font-semibold text-zinc-300 underline underline-offset-2 hover:text-white">
                        View your ticket
                      </Link>
                      {mailNote && <p role="status" className="mt-2 text-center text-xs text-zinc-400">{mailNote}</p>}
                      <button
                        type="button"
                        onClick={async () => {
                          setBusy(true);
                          const r = await cancelRegistration(expo.id);
                          setBusy(false);
                          setError(r.ok ? '' : r.error);
                          if (r.ok) setMailNote('');
                        }}
                        className="mt-3 w-full cursor-pointer text-xs text-zinc-500 underline-offset-4 hover:text-rose-300 hover:underline"
                      >
                        Cancel registration{price > 0 ? ' and refund' : ''}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={handleRegister}
                      disabled={seatsLeft === 0 || busy}
                      className={`mt-4 flex w-full cursor-pointer items-center justify-center rounded-full py-3.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${theme.primaryBtnClass}`}
                    >
                      {seatsLeft === 0
                        ? 'Sold out'
                        : !user
                        ? 'Sign in to register'
                        : price > 0
                        ? `Pay $${price} & register`
                        : 'Register for free'}
                    </button>
                  )}
                  {error && (
                    <p role="alert" className="mt-3 text-center text-xs text-rose-300">
                      {error}
                    </p>
                  )}
                </div>
              </Reveal>
            </div>
          </aside>
        </div>
      </section>
    </PublicLayout>
  );
}

export default function EventDetailPage() {
  const { id } = useParams();
  const { expos, publicLoaded } = useAppState();
  const expo = expos.find((e) => e.id === id);

  if (!expo) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-[900px] px-6 py-40 text-center">
          <h1 className="text-2xl font-semibold text-white">{publicLoaded ? 'Event not found' : 'Loading event…'}</h1>
          {publicLoaded && (
            <p className="mt-3 text-zinc-400">
              This event may have finished or been removed. <Link to="/events" className="underline">Browse all events</Link>
            </p>
          )}
        </div>
      </PublicLayout>
    );
  }
  return <EventDetailContent key={expo.id} expo={expo} />;
}
