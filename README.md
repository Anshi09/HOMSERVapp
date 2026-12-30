# HomeServe Customer App

HomeServe is a local home-services marketplace for Indian cities connecting customers with verified service professionals for direct bookings, custom jobs, quotations, scheduling, in-app chat, reviews, complaints, and payments.

## Environment Note

This workspace runs a **React 19 + TypeScript + Vite + Tailwind CSS** web runtime rather than a native Android emulator / Expo Go container. Accordingly, this build implements the complete **HomeServe Customer Mobile Application** as a responsive, touch-first mobile web application (thumb-zone ergonomic 5-tab bottom navigation on mobile, clean expanded multi-column layout on desktop) while maintaining a feature-based architecture ready to share domain types, validation schemas, pricing/booking logic, and Supabase SQL migrations with future Worker and Admin apps.

## Demo Data & Supabase Readiness

- When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are not configured, the app uses a clearly separated **local demo data adapter** (`src/services/mock/seedData.ts`) persisted in browser `localStorage`.
- Production PostgreSQL schema, double-booking unique index, private media storage paths, and Row Level Security (RLS) policies are documented in `docs/supabase-schema.sql`.
- Payment checkout uses a clearly marked **Razorpay Test Mode Adapter** — never store card details or UPI PINs on the client, and verify live payments only through signed backend webhooks / Edge Functions.

## Feature Structure

```text
src/
  types/          Shared Customer / Worker / Admin domain models
  utils/          Pure pricing, scheduling, filtering, and validation logic + unit tests
  schemas/        Zod schemas for auth, addresses, bookings, jobs, and reviews
  services/
    supabase/     Supabase config boundary
    mock/         Deterministic Indian city seed data (clearly marked demo adapter)
    maps/         Map abstraction (city/area service radius preview)
    payments/     Razorpay test-mode adapter
  store/          Zustand client state with localStorage persistence
  components/
    common/       Reusable buttons, cards, sheets, avatar, empty/error states
    navigation/   Responsive top header and 5-tab mobile bottom nav
  features/
    auth/         Splash, welcome, login, register, OTP, profile & location setup
    home/         Location selector, search, categories, offers, pros, upcoming booking
    explore/      Service search, filtering, sorting, service detail, pro profile
    bookings/     Direct booking wizard, recurrence, My Bookings tabs, booking detail
    jobs/         Post a Job form, received quotations, side-by-side comparison
    chat/         Customer–professional booking chat & notifications
    checkout/     Itemized breakdown, coupons, Razorpay test-mode checkout
    reviews/      Completed booking ratings, reviews, history
    complaints/   Raise complaint, evidence labels, resolution tracking
    profile/      Profile editing, saved addresses, payment history, policies, account deletion
docs/
  supabase-schema.sql
```

## Verification

Run pure logic unit tests:
```bash
npx --yes tsx --test src/utils/marketplace.test.ts
```

Type-check and build:
```bash
npm run lint
npm run build
```
