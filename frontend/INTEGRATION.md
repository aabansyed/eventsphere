# Backend ke saath chalana

Backend repo: https://github.com/Shehriyal-Aziz/E-project-sem-3-backend (branch `Waqas`)

1. Backend chalao (uske `CONNECT_FRONTEND.md` mein steps): `npm run seed` phir `npm start` -> port 5000.
2. `cd client && npm install && npm run dev` -> http://localhost:5173

`client/vite.config.js` `/api/...` ko `http://localhost:5000/...` par bhej deta hai (aur `/uploads` ko bhi), is liye
alag CORS ya URL set karne ki zaroorat nahi. Production mein `VITE_API_URL=https://...` do (`client/.env.example` dekho).

## Frontend ab backend se kya leta hai
- Login, signup (email confirm), forgot password (OTP), profile (naam, email, phone, photo), password change
- Events, exhibitors, booths (A1-A8 / B1-B8), exhibition registration, tickets (PDF download + email)
- Exhibitor: Register Exhibition (poster, seats, booth -> date -> slot), Edit, Attendees (approve/reject/remove/report), Organizer chat
- Admin: Dashboard numbers + PDF/CSV reports, Contact Leads, Attendees, Exhibitors, Exhibitor Requests, Exhibition Requests,
  Exhibition (finalized events), Messages
- Notifications (bell) sab roles ke liye, Rocco assistant (backend ka `/portal/rocco`, Gemini key na ho to website ke events se jawab)

Sab data `client/src/context/AppStateContext.jsx` aur `client/src/services/api.js` se guzarta hai.
Abhi bhi demo/local: sessions (schedule), support tickets (admin dashboard), neighbour-exhibitor chat, bookmarks.

## Purana `server/` folder
Ye mock Express server (contact/pass emails) ab zaroori nahi: contact form aur ticket email asli backend se hote hain.
Dono port 5000 use karte hain, is liye `npm run server` aur asli backend ek saath na chalayen.

## Tests
Browser (Selenium) par 46 checks aur backend par 110+ API checks pass hue (real MongoDB ke saath).
