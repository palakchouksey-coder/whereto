'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  MapPin,
  Sparkles,
  Compass,
  Wallet,
  Receipt,
  Navigation,
  ArrowRight,
  TrendingUp,
  Award,
  Coffee,
  CheckCircle2,
} from 'lucide-react';
import { BHOPAL_RESTAURANTS, BHOPAL_LOCALITIES } from '@/data/bhopalPlaces';
import { RestaurantCard } from '@/components/ui/RestaurantCard';
import { RestaurantImage } from '@/components/ui/RestaurantImage';

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocality, setSelectedLocality] = useState('All');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    } else if (selectedLocality !== 'All') {
      router.push(`/explore?locality=${encodeURIComponent(selectedLocality)}`);
    } else {
      router.push('/explore');
    }
  };

  // Curated collections
  const trendingCafes = BHOPAL_RESTAURANTS.filter((r) =>
    r.categories.includes('cafe') || r.ambience.includes('Aesthetic')
  ).slice(0, 3);

  const budgetFriendly = BHOPAL_RESTAURANTS.filter(
    (r) => r.costPerPerson <= 300
  ).slice(0, 3);

  const aestheticRooftops = BHOPAL_RESTAURANTS.filter(
    (r) => r.ambience.includes('Rooftop') || r.ambience.includes('Garden') || r.ambience.includes('Romantic')
  ).slice(0, 3);

  return (
    <div className="flex flex-col gap-16 md:gap-24 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative pt-8 sm:pt-14 pb-12 sm:pb-20 overflow-hidden">
        {/* Soft Decorative Pastel Gradient Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-[#FCE9DF]/50 via-[#E8E3F5]/40 to-transparent blur-3xl -z-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Heading, Subtext, Search Bar */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FEF7D2] border border-[#FBEA8D] text-xs font-bold text-[#8F720E] shadow-sm">
                <Sparkles className="w-4 h-4 text-[#EE7A65]" />
                <span>The Smart Bhopal Cafe & Dining Guide</span>
              </div>

              {/* Main Heading */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-black tracking-tight text-[#2D4739] leading-[1.12]">
                Good places.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2D4739] via-[#587561] to-[#EE7A65]">
                  Great memories.
                </span>
              </h1>

              {/* Supporting Text */}
              <p className="text-base sm:text-lg text-gray-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Discover beautiful cafes, find hidden gems and plan your next outing without worrying about your budget.
              </p>

              {/* Search Bar Form */}
              <form
                onSubmit={handleSearch}
                className="mt-4 p-2 sm:p-2.5 rounded-2xl sm:rounded-full bg-white shadow-xl border border-[#E5DEC9] flex flex-col sm:flex-row items-center gap-2 max-w-xl mx-auto lg:mx-0"
              >
                <div className="flex items-center gap-2.5 px-4 w-full flex-1">
                  <Search className="w-5 h-5 text-gray-400 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search cafes, rooftop, cold coffee, MP Nagar..."
                    className="w-full py-2 bg-transparent text-sm text-gray-800 placeholder-gray-400 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto px-2 sm:px-0">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-3 bg-[#2D4739] hover:bg-[#1E3327] text-white text-sm font-semibold rounded-xl sm:rounded-full shadow-md transition flex items-center justify-center gap-2"
                  >
                    <span>Search</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>

              {/* Popular Localities Pills */}
              <div className="pt-2">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2.5">
                  Popular in Bhopal:
                </span>
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  {BHOPAL_LOCALITIES.slice(0, 6).map((loc) => (
                    <button
                      key={loc}
                      onClick={() => {
                        setSelectedLocality(loc);
                        router.push(`/explore?locality=${encodeURIComponent(loc)}`);
                      }}
                      className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#F5F1E8] hover:bg-[#2D4739] hover:text-white text-gray-700 border border-[#E0D7C5] transition shadow-2xs"
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Hero Visual Showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Main Hero Card */}
                <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white transform rotate-1 hover:rotate-0 transition duration-500 bg-white">
                  <div className="relative h-72 sm:h-80 w-full bg-[#FAF6EE]">
                    <RestaurantImage
                      photo={BHOPAL_RESTAURANTS.find(r => r.id === 'bhopal-under-the-mango-tree')?.coverPhoto}
                      alt="Jehan Numa Palace Shamla Hills Bhopal"
                      category="exterior"
                      fill
                      priority
                      showAttribution
                      className="w-full h-full"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
                    <div className="absolute bottom-4 left-4 right-4 text-white z-10">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#EE7A65] text-white">
                        Heritage Dining • Shamla Hills
                      </span>
                      <h3 className="text-xl font-serif font-bold mt-1">Under The Mango Tree</h3>
                      <p className="text-xs text-white/80">Jehan Numa Palace • Royal Bhopali Cuisine & Barbecue</p>
                    </div>
                  </div>
                </div>

                {/* Floating Micro-Card 1: Budget Calculator Pill */}
                <div className="absolute -bottom-6 -left-4 sm:-left-8 bg-white/95 backdrop-blur-md rounded-2xl p-3.5 shadow-xl border border-[#E8E2D5] max-w-[220px] animate-bounce-subtle">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#FEF7D2] text-[#8F720E] flex items-center justify-center font-bold text-xs">
                      ₹
                    </div>
                    <div>
                      <div className="text-[11px] font-bold text-[#2D4739]">Within Your Budget</div>
                      <div className="text-[10px] text-gray-500">₹450 / person for 4 friends</div>
                    </div>
                  </div>
                </div>

                {/* Floating Micro-Card 2: Split The Bill Verified Pill */}
                <div className="absolute -top-4 -right-4 sm:-right-6 bg-white/95 backdrop-blur-md rounded-2xl p-3 shadow-xl border border-[#E8E2D5] flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                  <div className="text-[11px] font-bold text-[#2D4739]">
                    Fair Split Guaranteed
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FOUR PILLARS FEATURE CARDS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D4739]">
            Everything you need for the perfect outing
          </h2>
          <p className="text-sm text-gray-600 mt-2">
            No more endless WhatsApp debates, confusing menu screenshots, or unfair bill splitting.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Explore */}
          <Link
            href="/explore"
            className="group p-6 rounded-3xl bg-white border border-[#E8E2D5] shadow-sm hover:shadow-xl hover:border-[#7E9F88] transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#E8E3F5] text-[#584873] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-serif font-bold text-[#2D4739] group-hover:text-[#587561] transition">
                1. Explore Places
              </h3>
              <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                Search cafes by locality, radius, rating, open status, aesthetic ambience, or dietary preferences.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1 text-xs font-bold text-[#587561]">
              <span>Discover Bhopal spots</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 2: Smart Budget Finder */}
          <Link
            href="/budget-finder"
            className="group p-6 rounded-3xl bg-white border border-[#E8E2D5] shadow-sm hover:shadow-xl hover:border-[#7E9F88] transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#FEF7D2] text-[#8F720E] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Wallet className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-serif font-bold text-[#2D4739] group-hover:text-[#587561] transition">
                2. Smart Budget Finder
              </h3>
              <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                Enter ₹1,000 and 4 friends. Our algorithm calculates per-person capacity and ranks places to maximize value.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1 text-xs font-bold text-[#587561]">
              <span>Calculate budget fit</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 3: Split the Bill */}
          <Link
            href="/split-bill"
            className="group p-6 rounded-3xl bg-white border border-[#E8E2D5] shadow-sm hover:shadow-xl hover:border-[#7E9F88] transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#FCE9DF] text-[#A64528] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Receipt className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-serif font-bold text-[#2D4739] group-hover:text-[#587561] transition">
                3. Split the Bill
              </h3>
              <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                Item-by-item fair splitting. Vegetarians never pay for chicken biryani. Proportional taxes, discounts & paise precision.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1 text-xs font-bold text-[#587561]">
              <span>Try Bill Splitter</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 4: Get Directions */}
          <Link
            href="/explore"
            className="group p-6 rounded-3xl bg-white border border-[#E8E2D5] shadow-sm hover:shadow-xl hover:border-[#7E9F88] transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#C4D3C9] text-[#2D4739] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Navigation className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-serif font-bold text-[#2D4739] group-hover:text-[#587561] transition">
                4. Get Directions
              </h3>
              <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                One-tap turn-by-turn Google Maps navigation, live route travel times for two-wheelers, cars, and walking.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1 text-xs font-bold text-[#587561]">
              <span>Navigate on Maps</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </section>

      {/* 3. TRENDING CAFES SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EE7A65]">
              <TrendingUp className="w-4 h-4" />
              <span>Hot & Happening</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D4739] mt-1">
              Trending Cafes in Bhopal
            </h2>
          </div>
          <Link
            href="/explore?category=cafe"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2D4739] hover:text-[#587561] underline"
          >
            <span>View all cafes ({BHOPAL_RESTAURANTS.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trendingCafes.map((place) => (
            <RestaurantCard key={place.id} restaurant={place} />
          ))}
        </div>
      </section>

      {/* 4. BUDGET-FRIENDLY SPOTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-[#FEF7D2]/40 via-white to-[#FCE9DF]/40 border border-[#E8E2D5]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8F720E]">
                <Award className="w-4 h-4" />
                <span>Pocket Friendly • Maximum Flavor</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D4739] mt-1">
                Budget Eats Under ₹300 / Person
              </h2>
            </div>
            <Link
              href="/budget-finder"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2D4739] text-white text-xs font-semibold hover:bg-[#1E3327] transition"
            >
              <span>Smart Budget Matcher</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {budgetFriendly.map((place) => (
              <RestaurantCard key={place.id} restaurant={place} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. AESTHETIC & ROOFTOP DINING */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#584873]">
              <Coffee className="w-4 h-4" />
              <span>Date Nights & Aesthetic Ambience</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D4739] mt-1">
              Rooftops, Glasshouses & Green Gardens
            </h2>
          </div>
          <Link
            href="/explore?category=rooftop"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2D4739] hover:text-[#587561] underline"
          >
            <span>Explore Rooftops</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {aestheticRooftops.map((place) => (
            <RestaurantCard key={place.id} restaurant={place} />
          ))}
        </div>
      </section>

      {/* 6. CALL TO ACTION / GROUP OUTING PROMO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="relative rounded-3xl bg-gradient-to-r from-[#2D4739] to-[#1E3327] text-white p-8 sm:p-14 overflow-hidden shadow-2xl">
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#EE7A65] text-white uppercase tracking-wider">
              Group Outing Planner
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white leading-tight">
              Planning an outing with your college gang or team?
            </h2>
            <p className="text-sm sm:text-base text-gray-200 leading-relaxed font-normal">
              Create a group outing, shortlist your favorite Bhopal cafes, let everyone vote in real-time, and split the final bill effortlessly!
            </p>
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <Link
                href="/outings"
                className="px-6 py-3.5 bg-white text-[#2D4739] rounded-2xl text-sm font-bold shadow-lg hover:bg-[#FDFBF7] transition flex items-center gap-2"
              >
                <span>Plan Group Outing</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/split-bill"
                className="px-6 py-3.5 bg-white/10 text-white rounded-2xl text-sm font-semibold hover:bg-white/20 transition"
              >
                Direct Bill Split
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
