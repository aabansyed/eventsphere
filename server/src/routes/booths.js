import { Router } from 'express';
import mongoose from 'mongoose';
import Booth from '../models/Booth.js';

const router = Router();

const buildBooths = () => {
  const out = [];
  [['A', 'Floor 1'], ['B', 'Floor 2']].forEach(([letter, floor]) => {
    for (let n = 1; n <= 8; n += 1) {
      out.push({ boothId: `${letter}${n}`, floor, status: 'Available', exhibitorName: null });
    }
  });
  return out;
};

// MongoDB connect na ho to fallback list (server restart par reset ho jati hai)
let fallbackBooths = buildBooths();
const dbReady = () => mongoose.connection.readyState === 1;

// GET /api/booths?status=Available  — pehli call par 16 booths seed ho jate hain
router.get('/', async (req, res) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    if (!dbReady()) {
      return res.json(fallbackBooths.filter((b) => !req.query.status || b.status === req.query.status));
    }
    if ((await Booth.countDocuments()) === 0) await Booth.insertMany(buildBooths());
    return res.json(await Booth.find(filter).sort({ boothId: 1 }));
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load booths', error: err.message });
  }
});

// PATCH /api/booths/:boothId  { status, exhibitorName }
router.patch('/:boothId', async (req, res) => {
  const { status, exhibitorName } = req.body || {};
  if (!['Available', 'Reserved', 'Booked'].includes(status)) {
    return res.status(400).json({ message: 'status must be Available, Reserved or Booked' });
  }
  const update = { status, exhibitorName: status === 'Available' ? null : exhibitorName || null };
  try {
    if (!dbReady()) {
      const b = fallbackBooths.find((x) => x.boothId === req.params.boothId);
      if (!b) return res.status(404).json({ message: 'Booth not found' });
      Object.assign(b, update);
      return res.json(b);
    }
    const booth = await Booth.findOneAndUpdate({ boothId: req.params.boothId }, update, { new: true });
    if (!booth) return res.status(404).json({ message: 'Booth not found' });
    return res.json(booth);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update booth', error: err.message });
  }
});

export default router;