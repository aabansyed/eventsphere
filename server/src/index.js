import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import eventsRouter from './routes/events.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'EventSphere API',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'fallback-mode',
  });
});

app.use('/api/events', eventsRouter);

async function start() {
  if (process.env.MONGO_URI) {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log('Connected to MongoDB');
    } catch (err) {
      console.warn('MongoDB unavailable, running with fallback sample data:', err.message);
    }
  } else {
    console.log('MONGO_URI not set — running API with in-memory fallback data');
  }

  app.listen(PORT, () => {
    console.log(`EventSphere server listening on http://localhost:${PORT}`);
  });
}

start();
