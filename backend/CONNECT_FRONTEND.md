# Frontend se connect karne ke steps

Frontend repo: https://github.com/aabansyed/eventsphere  (folder `client/`)

## 1. Backend chalao
```bash
npm install
copy .env.example .env      # (Mac/Linux: cp .env.example .env)  phir .env mein MONGO_URL bharo
npm run seed                # demo accounts + events + 16 booths (ek baar)
npm start                   # http://localhost:5000
```
`.env` mein sab se zaroori: `MONGO_URL` (Atlas ya local MongoDB), `JWT_SECRET`, `CONFIRM_SECRET`, `SECRET_KEY`.
`SKIP_EMAIL=true` rakhoge to Gmail ke bina bhi register chalega (account foran confirm). Asli email chahiye to
`SKIP_EMAIL=false` karo aur `EMAIL_USER` / `EMAIL_PASS` (Gmail App Password) bharo.

## 2. Frontend chalao
```bash
cd client
npm install
npm run dev                 # http://localhost:5173
```
Vite `/api/...` ko khud `http://localhost:5000/...` par bhej deta hai (client/vite.config.js), is liye CORS ya URL
ka koi masla nahi. Backend kisi aur address par ho to `client/.env` mein `VITE_API_URL=https://...` do.

## 3. Demo accounts (password sab ka: `eventsphere-demo`)
| Role | Email |
|---|---|
| Admin | admin@eventsphere.io |
| Exhibitor | expo@vanguard-robotics.example.com |
| Attendee | elena.vance@enterprise.com |

## Forgot password
Sign-in page par "Forgot password?" -> email -> 6 digit OTP (5 minute) -> naya password (8 se 72 characters).
OTP email se jata hai. `SKIP_EMAIL=true` (development) mein email nahi jati, OTP backend ke console mein
`[SKIP_EMAIL] Body: ... OTP: 123456` ki line mein chhapta hai.

## Naye features (frontend + backend dono)
- **My Tickets** (`/tickets`): ticket number (`ES-XXXXXXXX`), status, PDF download, email par bhejna.
- **Exhibitor -> Attendees**: apni exhibition ke attendees ko approve / reject / remove karna (payment refund + seat wapas),
  admin ko report/complaint bhejna. **Edit** se topic, description, type, fee badalna.
- **Messages**: exhibitor <-> organizer asli chat (admin ke "Messages" page par reply, email bhi jati hai).
- **Notifications (bell)**: sab roles ke liye backend se, har 20 second mein refresh.
- **Admin dashboard**: asli numbers (`/admin/portal/overview`) aur report download (PDF/CSV, last 1 ya 6 mahine).
- **Rocco assistant** (website ka chat): `POST /portal/rocco` (bina login, Gemini). `GEMINI_API_KEY` na ho to frontend
  khud website ke events se jawab deta hai.
- **Become an exhibitor**: company details + registration document (PDF/JPG/PNG, logo optional). Admin accept karta hai to role exhibitor ho jata hai.
- **Profile**: naam, email, phone, photo (`/portal/me`). **Exhibition**: poster + seats (50 se 1000) ke saath.

## Backend mein kya badla gaya
- `mongo.js`: database ka naam ek hi (`Eproject`). Pehle register `EVENTSPHERE_RAG` mein likhta tha aur login `Eproject` se
  padhta tha, is liye login kabhi kaam nahi karta tha.
- `server.js`: `./Admin/admin.js` ko `./admin/admin.js` kiya (Linux/Mac par crash hota tha) + naye `/portal/*` routes.
- `middleware/auth.js`: galat token par ab HTTP 401/403 aata hai (body wahi hai).
- `user/user.js`: profile se password hash hata diya; blocked user login nahi kar sakta; `SKIP_EMAIL` support.
- `service/emailservice.js`: `SKIP_EMAIL=true` par email nahi bhejta.
- Naya folder `portal/` (frontend ke liye): public, account, attendee (registrations, tickets), exhibitor (exhibitions, attendees, messages),
  admin (requests, users, messages, overview, report) aur notifications routes.
- `seed.js`, `.env.example`, `.gitignore` (pehle `node_modules` commit ho rahi thi: `git rm -r --cached node_modules`).

## Booth table (A1-A8 Floor 1, B1-B8 Floor 2)
Collection `boothInventory`, pehli request par khud ban jata hai. Status: Available / Reserved / Booked.
- Exhibitor form submit -> booth Reserved
- Admin approve -> Booked | reject/delete -> Available
- Exhibition ka waqt khatam -> status `completed`, booth Available, date + slot free (har minute check hota hai)
