# WhereTo? — Discover. Decide. Divide.
### Smart Location-Based Cafe Discovery, Outing Planning & Intelligent Bill Splitting

[![Next.js 16](https://img.shields.io/badge/Next.js-16.4.6-black)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.3.0-blue)](https://react.dev/)
[![Tailwind CSS 4](https://img.shields.io/badge/TailwindCSS-v4-38bdf8)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E)](https://supabase.com/)
[![Tests Passing](https://img.shields.io/badge/Tests-11%2F11%20Passed-brightgreen)](tests/run-tests.mjs)

---

## 🌟 1. Project Vision

**WhereTo?** is an aesthetic, modern web application that solves the three universal outing dilemmas:
1. **Discover**: *"Where should we go in Bhopal (MP Nagar, Arera Colony, 10 No. Market, Kolar, Shamla Hills)?"*
2. **Decide**: *"We have ₹1,000 and 4 friends. Which cafe matches our budget, mood, and food preferences?"*
3. **Divide**: *"How do we split the bill fairly so vegetarians don't pay for chicken biryani, and taxes are distributed proportionally down to the exact paisa?"*

Initial launch location: **Bhopal, Madhya Pradesh, India** (expandable pan-India).

---

## 🎨 2. Design System & Aesthetics

Crafted with a warm, playful, and trustworthy color scheme:
- **Warm Cream** (`#FDFBF7`)
- **Sage Green** (`#7E9F88`)
- **Forest Green** (`#2D4739`)
- **Soft Lavender** (`#E8E3F5`)
- **Peach** (`#FCE9DF`)
- **Butter Yellow** (`#FEF7D2`)
- **Muted Coral** (`#EE7A65`)
- Modern typography pairing: **Playfair Display** (editorial headings) & **Plus Jakarta Sans** (clean modern UI).

---

## 🚀 3. Key Modules & Features

### 1. Curated Cafe & Restaurant Discovery (`/explore`)
- Search by city, locality (MP Nagar, Arera Colony, New Market, Kolar Road, Bawadiya Kalan, etc.), or specific dish.
- Distance calculation via Haversine formula from current GPS coordinates or city center.
- Search radius filter (500m, 1km, 3km, 5km, 10km).
- Filters: Pure Veg, Open Now, Best Rated (4.5+), Budget tiers.
- Interactive list view & custom styled Bhopal Metro map view.
- Missing cafe submission portal.

### 2. Restaurant Profiles (`/places/[id]`)
- High-res photo gallery with thumbnail switcher.
- On-premise verified menu with dish prices, bestseller tags, and dietary indicators.
- **Smart Budget Suitability Calculator**: Enter your group budget and headcount to get instant *"Within Budget"* or *"Stretch Needed"* status.
- One-click Google Maps turn-by-turn navigation link with estimated travel times for two-wheelers, cars, and walking.
- Direct "Split Bill with this Menu" button.

### 3. Smart Budget Finder (`/budget-finder`)
- Multi-criteria weighted decision engine:
  - Budget compatibility: **40%**
  - Purpose compatibility: **20%**
  - Location proximity: **15%**
  - Rating: **15%**
  - Ambience match: **10%**
- Outputs ranked recommendations: *Best Match*, *Cheapest Pick*, *Highest Rated*, and *Slightly Above Budget (Worth the Stretch)*.

### 4. Intelligent Split The Bill (`/split-bill`)
- **Dietary-Fair Splitting**: Vegetarians never pay for non-vegetarian dishes.
- Item-by-item consumption assignment (single person, multiple friends, or all).
- **Proportional Taxes & Discounts**: GST (5% / 18%) and discounts are distributed according to each person's consumed subtotal.
- **Paise-Level Precision**: Exact reconciliation guarantees `sum(individual payables) === grandTotal`.
- Unassigned item warning prevents silent bill leaks.
- Quick UPI settlement links (`upi://pay?pa=...`) for GPay, PhonePe, and Paytm.
- WhatsApp formatted summary generator for instant group chat sharing.

### 5. Restaurant Comparison (`/compare`)
- Compare up to 3 restaurants side-by-side across rating, cost for two, cuisines, ambience, Jain availability, and amenities.

### 6. Group Outing Planner (`/outings`)
- Create outing events, set target budgets, and shortlist cafes.
- Shareable invitation links.
- Real-time poll voting with live winner selection.

### 7. Saved Places (`/saved`) & User Profile (`/profile`)
- LocalStorage persistence for guest users + Supabase cloud synchronization.

---

## 🛠️ 4. Technology Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide React.
- **Backend**: Next.js Route Handlers (`/api/places/search`, `/api/places/details`, `/api/geocode`).
- **Database & Auth**: Supabase PostgreSQL with Row Level Security (RLS) policies.
- **Maps**: Google Maps URLs & Geocoding API with high-precision offline Bhopal dataset.
- **Testing**: Built-in test suite (`npm test`) with 11/11 automated checks.

---

## ⚙️ 5. Getting Started & Setup

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/your-username/whereto.git
cd whereto
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Fill in your credentials (the app runs gracefully in Demo Mode even without keys):
```ini
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
GOOGLE_PLACES_API_KEY=your-google-places-key-here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Setup Supabase Database
Run the complete SQL migration file in your Supabase SQL Editor:
```bash
# File located at:
supabase/schema.sql
```
This sets up `profiles`, `saved_places`, `user_preferences`, `outing_plans`, `outing_votes`, `bills`, `bill_participants`, and all Row Level Security (RLS) policies.

### 4. Run Automated Test Suite
```bash
npm test
```

### 5. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Build for Production
```bash
npm run build
npm run start
```

---

## 📦 6. Deployment to Vercel

WhereTo? is pre-configured for one-click deployment on Vercel:
1. Push this repository to GitHub or GitLab.
2. In Vercel, click **Add New Project** and select the repository.
3. Add the environment variables from `.env.example`.
4. Deploy! The Next.js 16 Turbopack build creates optimized serverless pages and route handlers automatically.

---

## 📄 License
MIT © WhereTo? Technologies
Built with ❤️ in Bhopal, MP.
