-- ==============================================================================
-- WHERETO? DATABASE SCHEMA & ROW LEVEL SECURITY (RLS) POLICIES
-- Platform: Supabase / PostgreSQL
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES (Extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  phone_number TEXT,
  default_city TEXT DEFAULT 'Bhopal',
  default_locality TEXT DEFAULT 'MP Nagar',
  dietary_preference TEXT DEFAULT 'no-pref' CHECK (dietary_preference IN ('veg', 'non-veg', 'vegan', 'jain', 'no-pref')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone" 
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile" 
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" 
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- 2. SAVED PLACES (Wishlist & Collections)
CREATE TABLE IF NOT EXISTS public.saved_places (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  restaurant_id TEXT NOT NULL,
  collection_name TEXT DEFAULT 'Favorites',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, restaurant_id)
);

ALTER TABLE public.saved_places ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own saved places" 
  ON public.saved_places FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can save places" 
  ON public.saved_places FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove their saved places" 
  ON public.saved_places FOR DELETE USING (auth.uid() = user_id);

-- 3. USER PREFERENCES (Budget, Ambience & Dietary Defaults)
CREATE TABLE IF NOT EXISTS public.user_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  preferred_budget_per_person NUMERIC(10, 2) DEFAULT 500,
  preferred_ambiences TEXT[] DEFAULT ARRAY['Aesthetic', 'Cozy'],
  favorite_cuisines TEXT[] DEFAULT ARRAY['Continental', 'North Indian'],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own preferences" 
  ON public.user_preferences FOR ALL USING (auth.uid() = user_id);

-- 4. RESTAURANT SUBMISSIONS (Community suggestions for missing places)
CREATE TABLE IF NOT EXISTS public.restaurant_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  locality TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Bhopal',
  google_maps_url TEXT,
  estimated_cost_for_two NUMERIC(10, 2),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.restaurant_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a place" 
  ON public.restaurant_submissions FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view their own submissions" 
  ON public.restaurant_submissions FOR SELECT USING (auth.uid() = user_id);

-- 5. GROUP OUTING PLANS
CREATE TABLE IF NOT EXISTS public.outing_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organizer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  outing_date DATE,
  outing_time TIME,
  locality TEXT DEFAULT 'MP Nagar',
  target_budget NUMERIC(10, 2) DEFAULT 1000,
  winning_restaurant_id TEXT,
  status TEXT DEFAULT 'planning' CHECK (status IN ('planning', 'voting', 'decided')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.outing_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public outings are readable by shareable link" 
  ON public.outing_plans FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create outing plans" 
  ON public.outing_plans FOR INSERT WITH CHECK (auth.uid() = organizer_id OR organizer_id IS NULL);

CREATE POLICY "Organizer can update their outing plan" 
  ON public.outing_plans FOR UPDATE USING (auth.uid() = organizer_id);

-- 6. OUTING SHORTLIST & VOTES
CREATE TABLE IF NOT EXISTS public.outing_votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  outing_id UUID NOT NULL REFERENCES public.outing_plans(id) ON DELETE CASCADE,
  restaurant_id TEXT NOT NULL,
  voter_identifier TEXT NOT NULL, -- User UUID or Guest nickname
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(outing_id, restaurant_id, voter_identifier)
);

ALTER TABLE public.outing_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone with outing link can view votes" 
  ON public.outing_votes FOR SELECT USING (true);

CREATE POLICY "Anyone can cast vote in outing" 
  ON public.outing_votes FOR INSERT WITH CHECK (true);

-- 7. BILLS & EXPENSES
CREATE TABLE IF NOT EXISTS public.bills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  creator_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  restaurant_name TEXT NOT NULL,
  bill_date DATE DEFAULT CURRENT_DATE,
  items_subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  service_charge NUMERIC(10, 2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  tip_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  grand_total NUMERIC(10, 2) NOT NULL DEFAULT 0,
  is_reconciled BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.bills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view bills they created" 
  ON public.bills FOR SELECT USING (auth.uid() = creator_id OR creator_id IS NULL);

CREATE POLICY "Users can insert bills" 
  ON public.bills FOR INSERT WITH CHECK (true);

-- 8. BILL PARTICIPANTS
CREATE TABLE IF NOT EXISTS public.bill_participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bill_id UUID NOT NULL REFERENCES public.bills(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  dietary_preference TEXT DEFAULT 'no-pref',
  item_subtotal NUMERIC(10, 2) DEFAULT 0,
  tax_contribution NUMERIC(10, 2) DEFAULT 0,
  discount_share NUMERIC(10, 2) DEFAULT 0,
  tip_share NUMERIC(10, 2) DEFAULT 0,
  final_payable NUMERIC(10, 2) NOT NULL DEFAULT 0,
  is_paid BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.bill_participants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View bill participants" 
  ON public.bill_participants FOR SELECT USING (true);

CREATE POLICY "Insert bill participants" 
  ON public.bill_participants FOR INSERT WITH CHECK (true);

CREATE POLICY "Update bill participants" 
  ON public.bill_participants FOR UPDATE USING (true);

-- Indexes for high-performance lookups
CREATE INDEX IF NOT EXISTS idx_saved_places_user ON public.saved_places(user_id);
CREATE INDEX IF NOT EXISTS idx_outing_votes_outing ON public.outing_votes(outing_id);
CREATE INDEX IF NOT EXISTS idx_bill_participants_bill ON public.bill_participants(bill_id);
