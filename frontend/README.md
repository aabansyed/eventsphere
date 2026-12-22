# EventSphere Management — Exhibition & Trade Shows Frontend

A production-quality React.js frontend for **EventSphere Management** built with React Router DOM, Tailwind CSS, Lucide React, and Framer Motion, structured cleanly for MERN stack integration.

## Dual Switchable Themes (Persisted via `localStorage`)
- **Midnight Luxe** (`#171717`, `#D4AF37`, `#F5E6C8`, `#6B7280`)
- **Noir Modern** (`#0B1220`, `#18263B`, `#477BFF`, `#42D6C5`, `#F0F4FF`)

## Three Role Interfaces & Routes
1. **Attendee — Public Website**
   - `/` — Home (Hero, Featured Expos, Upcoming Trade Shows, Categories, Featured Exhibitors, Highlights, Become an Exhibitor CTA, Footer)
   - `/events` & `/events/:id` — Expos Directory, Event Registration, Schedule & Workshops (Register + Bookmark), Interactive Floor Plan
   - `/exhibitors` — Exhibitor Directory, Search & Filtering, Exhibitor Profiles, Direct Communication UI
   - `/about`, `/features`, `/contact` — Editorial info, platform capabilities, and validated Feedback & Contact form
   - `/signin` & `/get-started` — Dedicated Sign In and Registration/Onboarding pages
2. **Exhibitor — Dashboard (`/dashboard/exhibitor`)**
   - Overview & Status, Company Profile (Logo & Description), Products & Services, Expo Applications & Document Submission UI, Interactive Booth Selection & Reservation, Staff Roster, Organizer & Neighbor Messaging
3. **Admin / Organizer — Dashboard (`/dashboard/admin`)**
   - Analytics & Real-Time Operations Stream, Expo CRUD & Floor Plan Booth Allocation, Exhibitor Application Approvals (Approve/Reject), Schedule & Speaker Management, User Management & Support Tickets

## Backend Integration Point
All mock adapters live in `client/src/services/api.js` and `client/src/context/AppStateContext.jsx`, ready to connect to teammates' Node.js, Express.js, and MongoDB APIs.

## Run Locally
```bash
cd client
npm install
npm run dev
```

---

## Backend ke saath chalana
Asli backend (Express + MongoDB) se connect karne ke steps `INTEGRATION.md` mein hain.
