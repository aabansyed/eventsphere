/**
 * Rocco ka "dimagh". UI sirf askRocco() ko jaanti hai.
 *
 * Asli RAG backend jodne ke liye client/.env mein:
 *   VITE_ROCCO_API_URL=https://your-server.com/api/rocco
 * Request : POST { message, history: [{ role: 'user' | 'assistant', content }] }
 * Response: { answer: string, sources?: [{ title: string, url: string }] }
 *
 * URL set na ho to DEMO mode chalta hai: website ke events/sessions data mein keyword search. Ye AI nahi hai.
 */
import { priceStatus } from '../config/seats';
import { API_BASE_URL } from './api';

// Backend ka /portal/rocco (Gemini). VITE_ROCCO_API_URL se koi aur server bhi diya ja sakta hai.
const API_URL = import.meta.env.VITE_ROCCO_API_URL || `${API_BASE_URL}/portal/rocco`;

export const ROCCO_IS_DEMO = !API_URL;

const wait = (ms, signal) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });

const STOP_WORDS = new Set(
  'the and for are is what when where which how much many about tell show me any event events expo expos of on in to a an do does can i my hai hain ka ki ke kya kab kahan konsa batao mujhe'.split(' ')
);

const words = (text) =>
  String(text || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));

const toSource = (e) => ({ title: e.title, url: `/events/${e.id}` });

function demoAnswer(message, { expos, sessions, getSeatsLeft }) {
  const q = message.toLowerCase();
  const has = (re) => re.test(q);

  // Sawal mein kisi event ka naam / city / category hai?
  const terms = words(message);
  const ranked = expos
    .map((e) => {
      const hay = words(`${e.title} ${e.city} ${e.category}`);
      return { e, score: terms.filter((t) => hay.includes(t)).length };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
  const matched = ranked.filter((r) => r.score === ranked[0]?.score).map((r) => r.e);
  const pool = (matched.length ? matched : expos).slice(0, 4);

  if (has(/^\s*(hi|hello|hey|salam|assalam)\b/)) {
    return { answer: 'Hello! I am Rocco. Ask me about events, dates, venues, ticket prices, seats or workshops.' };
  }
  if (has(/exhibit|booth|stall/)) {
    return {
      answer: 'To exhibit, create an exhibitor account. From your dashboard you can register an exhibition by choosing a booth, date and time slot. The organizer reviews it before it goes live.',
      sources: [{ title: 'Become an Exhibitor', url: '/get-started?role=exhibitor' }],
    };
  }
  if (has(/register|sign ?up|join|ticket kaise|how.*(book|attend)/)) {
    return {
      answer: 'Sign in (or create an attendee account), open an event and press the register button. Free events confirm right away; paid events are charged from your demo wallet.',
      sources: [{ title: 'Create an attendee account', url: '/register' }, ...pool.slice(0, 2).map(toSource)],
    };
  }
  if (has(/workshop|session|keynote|schedule|agenda/)) {
    if (!sessions.length) return { answer: 'No sessions are scheduled right now.' };
    return {
      answer: `Upcoming sessions:\n${sessions.slice(0, 4).map((s) => `• ${s.title}`).join('\n')}`,
      sources: [{ title: 'Full schedule', url: '/events#schedule' }],
    };
  }

  if (!expos.length) return { answer: 'There are no events listed right now. Please check back soon.' };

  if (has(/\bfree\b|muft/)) {
    const free = expos.filter((e) => priceStatus(e) === 'Free');
    if (!free.length) return { answer: 'No free events are listed right now.', sources: [{ title: 'Browse all events', url: '/events' }] };
    return { answer: `Free events:\n${free.map((e) => `• ${e.title}: ${e.date}`).join('\n')}`, sources: free.slice(0, 4).map(toSource) };
  }

  let line = null;
  if (has(/price|fee|cost|free|paid|ticket|kitn[ea] pais/)) line = (e) => `• ${e.title}: ${e.ticketPrice || 'Free'}`;
  else if (has(/seat|available|sold|full/)) line = (e) => `• ${e.title}: ${getSeatsLeft(e)} of ${e.seatsTotal} seats left`;
  else if (has(/where|venue|city|location|kahan/)) line = (e) => `• ${e.title}: ${[e.venue, e.city].filter(Boolean).join(', ')}`;
  else if (has(/when|date|time|kab/) || matched.length || has(/event|expo|show|list|upcoming/))
    line = (e) => `• ${e.title}: ${e.date}${e.city ? `, ${e.city}` : ''}`;

  if (!line) {
    return {
      answer: 'I could not find that. Try asking about events, dates, venues, prices, seats or workshops.',
      sources: [{ title: 'Browse all events', url: '/events' }],
    };
  }
  return { answer: pool.map(line).join('\n'), sources: pool.map(toSource) };
}

export async function askRocco(message, { history = [], signal, ...data }) {
  if (API_URL) {
    try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history }),
      signal,
    });
    if (!res.ok) throw new Error(`Rocco API error ${res.status}`);
    const body = await res.json();
    return { answer: String(body.answer || ''), sources: Array.isArray(body.sources) ? body.sources : [] };
    } catch (err) {
      if (err?.name === 'AbortError') throw err;
      // AI server band ya Gemini key nahi: website ke asli events se jawab do
    }
  }
  await wait(700, signal);
  return demoAnswer(message, data);
}