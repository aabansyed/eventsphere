import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import contactRouter from './routes/contact.js';
import eventsRouter from './routes/events.js';
import passRouter from './routes/pass.js';
import { checkMailer } from './utils/mailer.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));

app.use(helmet()); // Security headers
app.use(cors({ origin: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim()) }));
// Har IP ke liye overall limit (flood se bachao)
app.use(rateLimit({ windowMs: 60 * 1000, limit: 120, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use(express.json({ limit: '10kb' })); // Bari payloads reject

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'EventSphere API',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'fallback-mode',
  });
});

app.use('/api/events', eventsRouter);
app.use('/api/contact', contactRouter);
app.use('/api/pass', passRouter);

// Errors mein stack trace bahar na jaye
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({ message: status < 500 ? 'Invalid request' : 'Server error' });
});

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

  const server = app.listen(PORT, () => {
    console.log(`EventSphere server listening on http://localhost:${PORT}`);
    checkMailer();
  });
  // Slow-request attacks ke liye timeouts
  server.headersTimeout = 10 * 1000;
  server.requestTimeout = 30 * 1000;
}

start();