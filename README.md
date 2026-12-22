# EventSphere (frontend + backend, connected)

```
eventsphere-complete/
  backend/    Express + MongoDB   (Shehriyal-Aziz/E-project-sem-3-backend, branch Waqas)
  frontend/   React + Vite        (aabansyed/eventsphere, latest main: dd40f85 + backend connection)
```

## Chalane ke steps (2 terminal)

**Terminal 1: backend**
```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env   -> phir MONGO_URL bharo
npm run seed                # demo data (ek baar)
npm start                   # http://localhost:5000
```

**Terminal 2: frontend**
```bash
cd frontend/client
npm install
npm run dev                 # http://localhost:5173
```

Demo login (password `eventsphere-demo`):
- admin@eventsphere.io
- expo@vanguard-robotics.example.com (exhibitor)
- elena.vance@enterprise.com (attendee)

Zaroori: `backend/.env` mein `MONGO_URL` (MongoDB Atlas ya local). Development ke liye `SKIP_EMAIL=true` (email ke bina chalta hai;
OTP backend console mein dikhta hai). Asli email ke liye `SKIP_EMAIL=false` + Gmail App Password. Rocco AI ke liye `GEMINI_API_KEY` (optional).

Details: `backend/CONNECT_FRONTEND.md`, `frontend/INTEGRATION.md`.
