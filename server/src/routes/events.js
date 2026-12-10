import { Router } from 'express';
import mongoose from 'mongoose';
import Event from '../models/Event.js';

const router = Router();

const fallbackEvents = [
  {
    _id: '1',
    title: 'Global AI & Tech Innovation Summit',
    category: 'Technology',
    date: 'Oct 18–20, 2026',
    location: 'San Francisco & Virtual',
    attendees: '12,500+',
    status: 'Featured',
    description: 'Connect with industry pioneers shaping enterprise AI, cloud infrastructure, and interactive platforms.',
  },
  {
    _id: '2',
    title: 'World SaaS & Founders Expo',
    category: 'Business',
    date: 'Nov 04–06, 2026',
    location: 'London, UK',
    attendees: '8,400+',
    status: 'Upcoming',
    description: 'Three days of executive keynotes, exhibitor showcases, and high-growth B2B networking.',
  },
  {
    _id: '3',
    title: 'NextGen Design & Experience Forum',
    category: 'Design',
    date: 'Dec 02–03, 2026',
    location: 'Tokyo, Japan',
    attendees: '5,900+',
    status: 'Live',
    description: 'Explore spatial interfaces, experiential branding, and digital event production at scale.',
  },
];

router.get('/', async (_req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const events = await Event.find().sort({ createdAt: -1 });
      return res.json(events.length ? events : fallbackEvents);
    }
    return res.json(fallbackEvents);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load events', error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(201).json({ _id: String(Date.now()), ...req.body });
    }
    const created = await Event.create(req.body);
    return res.status(201).json(created);
  } catch (err) {
    return res.status(400).json({ message: 'Invalid event payload', error: err.message });
  }
});

export default router;
