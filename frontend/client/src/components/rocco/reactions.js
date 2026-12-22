/** Message ke hisaab se Rocco ka reaction. Upar wala rule pehle jeetta hai. */
const RULES = [
  ['sad', /\b(stupid|useless|bad|worst|hate|idiot|bakwas|bekar|sad|angry|cancel|refund|problem|complain)\b/],
  ['love', /\b(thanks|thank you|thankyou|shukriya|love|great|awesome|amazing|nice|good job|best)\b/],
  ['laugh', /\b(haha+|hehe+|lol|joke|funny)\b/],
  ['sleepy', /\b(sleep|sleepy|good ?night|bored|tired)\b/],
  ['hello', /\b(hi|hello|hey|salam|assalam|bye|goodbye|allah hafiz)\b/],
  ['excited', /\b(free|muft)\b/],
  ['money', /\b(price|prices|fee|cost|paid|ticket|tickets|pay|wallet|money)\b|\$/],
  ['surprised', /\b(seat|seats|sold|full|hurry)\b/],
  ['cool', /\b(workshop|workshops|schedule|session|sessions|keynote|agenda|speaker|exhibit|exhibitor|booth)\b/],
  ['excited', /\b(event|events|expo|expos|upcoming)\b/],
];

export const moodFor = (question, { error, notFound } = {}) => {
  if (error) return 'sad';
  const q = String(question).toLowerCase();
  const hit = RULES.find(([, re]) => re.test(q));
  if (hit) return hit[0];
  return notFound ? 'confused' : 'happy';
};

/** Chat band ho to Rocco baari baari ye karta hai taake user notice kare */
export const ATTENTION = [
  { mood: 'hello', text: 'Hello! I am Rocco 👋' },
  { mood: 'curious', text: 'Looking for an event?' },
  { mood: 'excited', text: 'Ask me about free events ✨' },
  { mood: 'cool', text: 'I know the schedule 😎' },
  { mood: 'love', text: 'I love helping!' },
  { mood: 'money', text: 'Need ticket prices?' },
  { mood: 'surprised', text: 'Have you checked the seats?' },
  { mood: 'laugh', text: 'Psst… tap me!' },
  { mood: 'sleepy', text: 'So quiet here… zzz' },
];