# JUBILATION 2K27 — Official Festival Platform

National-Level Technical, Cultural & Inter-Collegiate Sports Fest web platform for **Narasaraopeta Engineering College (Autonomous)** in association with **Narasaraopeta Institute of Pharmaceutical Sciences (NIPS)**.

- **Main Festival Dates:** 7, 8 & 9 January 2027
- **Sports Dates:** 6 & 7 January 2027 (Cricket registration deadline: 28-12-2026, 4:00 PM IST)
- **Cultural Dates:** 8 & 9 January 2027
- **Tagline:** *BEYOND THE ORDINARY. INTO THE EXTRAORDINARY.*

## Architecture & Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS with custom JUBILATION CSS design tokens (`#17091F`, `#260B38`, `#85145F`, `#FF5B25`, `#FFC928`)
- **Typography:** Space Grotesk, Outfit, Inter (via `next/font/google`)
- **3D WebGL:** Three.js + React Three Fiber + Drei (dynamically loaded on homepage desktop only, with static SVG fallback for mobile and `prefers-reduced-motion`)
- **Animation:** Framer Motion (plus GSAP installed for custom timeline extensions)
- **Forms & Validation:** React Hook Form + Zod (client and server)
- **Backend:** Supabase (PostgreSQL, Auth, Storage, Row Level Security)
- **Deployment:** Vercel

## Local Development Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```
3. Fill in your Supabase credentials in `.env.local` (never expose `SUPABASE_SERVICE_ROLE_KEY` to client code):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL`
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Build for production:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```

## Database Setup (Supabase)

1. Create a new Supabase project.
2. Open the **SQL Editor** and run `supabase/migrations/001_initial_schema.sql`.
3. Run `supabase/seed.sql` to populate the 5 categories, 9 departments, 27 poster-verified competitions, date blocks, leadership/coordinators, sponsors, and societies.
4. Create a Supabase Storage bucket named `festival-media` for official institutional logos and sponsor graphics. Restrict upload/delete policies to `public.is_admin_or_organizer()`.
5. Create an organizer account in **Authentication -> Users**, then promote their role in `public.profiles`:
   ```sql
   update public.profiles set role = 'super_admin' where email = 'your-email@nrtec.in';
   ```

## Routes

- `/` — Immersive 3D homepage (Sections A–J)
- `/events` — Searchable, filterable directory of all 27 competitions
- `/events/[slug]` — Individual competition details & rules
- `/schedule` — Main festival (7–9 Jan) and Sports (6–7 Jan) timelines
- `/about` — NEC, NIPS, accreditations, poster guidelines, and full official poster
- `/contact` — Official contact info, convenors, sports desk, and student coordinators
- `/register` — Dynamic individual/team registration form
- `/register/success` — Registration confirmation page with reference code
- `/register/status` — Secure lookup by reference code + email
- `/admin/login` — Organizer authentication screen
- `/admin` — Protected dashboard (fails closed if unauthenticated or unconfigured)
- `/api/registrations` — Validated, rate-limited registration POST endpoint
- `/api/registrations/lookup` — Rate-limited status lookup endpoint
- `/api/admin/registrations/export` — Auth-gated CSV export (formula-injection safe + audit logged)
- `/api/admin/events` — Auth-gated event management PATCH endpoint

## Pending Organizer Confirmations (Never Invented)

Before launching registrations publicly, confirm and update these items via Supabase or `/admin`:

1. **Exact hourly timings and venue/hall assignments** for every event.
2. **Registration fees and payment policies** (if any — no payment flow is active).
3. **Prize money / certificates** for each competition.
4. **Full official rulebooks** and judging criteria for all 27 events.
5. **Sports squad sizes** (Kabaddi, Volleyball, Cricket, Throwball, Tennikoit) and Tennikoit singles/doubles format.
6. **Student coordinator phone numbers with unusual digit lengths on the poster:**
   - Sk. Khadeer (MECH): `782291809` (9 digits)
   - T. Ayyappa (Civil): `79993563424` (11 digits)
   - Purnima (Pharm.D): `733722587` (9 digits)
   - Bharath (Pharm.D): `88851815888` (11 digits)
7. **Cultural event lineup** (8–9 January 2027).
8. **Official vector logo files** for NEC, NIPS, professional societies (including confirming the two smaller circular emblems), and sponsors.
9. **Official social media URLs** for `/nrtenggcollege`.
10. **Email/SMS notification provider credentials** (e.g., Resend) before enabling automated confirmations.
