import Link from 'next/link';
import {
  Compass,
  Wallet,
  Receipt,
  Navigation,
  CheckCircle,
  Users,
  ShieldCheck,
  Heart,
  ArrowRight,
} from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Brand Hero */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FEF7D2] text-[#8F720E] text-xs font-bold border border-[#FBEA8D]">
          <Compass className="w-4 h-4 text-[#EE7A65]" />
          <span>Our Vision & Story</span>
        </div>
        <h1 className="text-4xl sm:text-6xl font-serif font-black text-[#2D4739] tracking-tight">
          Discover. Decide. Divide.
        </h1>
        <p className="text-base sm:text-lg text-gray-600 leading-relaxed font-normal">
          WhereTo? was born in Bhopal to solve the ultimate everyday dilemma:{' '}
          <em className="text-[#2D4739] font-medium not-italic">
            &ldquo;Where should we go? How much will it cost? And who pays for what?&rdquo;
          </em>
        </p>
      </div>

      {/* The Problem & The Solution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
        <div className="p-8 rounded-3xl bg-rose-50/50 border border-rose-100 space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-rose-700">
            The Problem
          </span>
          <h3 className="text-2xl font-serif font-bold text-gray-900">
            The Outing Research Exhaustion
          </h3>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            Planning a weekend hangout or group dinner usually means juggling five apps: checking Instagram reels for aesthetic vibes, squinting at blurry menu photos on Google Maps, arguing in WhatsApp group chats over budgets, and then feeling uncomfortable when the bill arrives and vegetarian friends are asked to split chicken dishes equally.
          </p>
        </div>

        <div className="p-8 rounded-3xl bg-[#FAF6EE] border border-[#E5DEC9] space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-[#587561]">
            The WhereTo? Solution
          </span>
          <h3 className="text-2xl font-serif font-bold text-[#2D4739]">
            All Outing Needs Under One Roof
          </h3>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            WhereTo? integrates curated cafe discovery, instant spending capacity recommendations, one-tap turn-by-turn Google Maps navigation, and an intelligent item-wise bill splitting engine that guarantees paise-accurate fairness based on what each friend actually ate.
          </p>
        </div>
      </div>

      {/* 4 Core Pillars */}
      <div className="space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D4739]">
            The Five Pillars of WhereTo?
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Engineered for students, couples, foodies, and group planners.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-white border border-[#E8E2D5] space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E8E3F5] text-[#584873] flex items-center justify-center font-bold">
              <Compass className="w-5 h-5" />
            </div>
            <h4 className="text-base font-serif font-bold text-[#2D4739]">
              1. Curated Discovery
            </h4>
            <p className="text-xs text-gray-500 leading-relaxed">
              Explore authentic Bhopal spots across MP Nagar, Arera Colony, 10 No. Market, Kolar, and Shamla Hills with verified menus and pricing.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-[#E8E2D5] space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FEF7D2] text-[#8F720E] flex items-center justify-center font-bold">
              <Wallet className="w-5 h-5" />
            </div>
            <h4 className="text-base font-serif font-bold text-[#2D4739]">
              2. Smart Budget Matcher
            </h4>
            <p className="text-xs text-gray-500 leading-relaxed">
              Enter your group size and budget. Our weighted multi-criteria algorithm calculates capacity and highlights the best options.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-[#E8E2D5] space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FCE9DF] text-[#A64528] flex items-center justify-center font-bold">
              <Receipt className="w-5 h-5" />
            </div>
            <h4 className="text-base font-serif font-bold text-[#2D4739]">
              3. Intelligent Split Bill
            </h4>
            <p className="text-xs text-gray-500 leading-relaxed">
              Fair item-wise allocation. Vegetarians never pay for non-veg items. Proportional GST and discount distribution with zero paise drift.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-[#E8E2D5] space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-[#C4D3C9] text-[#2D4739] flex items-center justify-center font-bold">
              <Navigation className="w-5 h-5" />
            </div>
            <h4 className="text-base font-serif font-bold text-[#2D4739]">
              4. Turn-by-Turn Navigation
            </h4>
            <p className="text-xs text-gray-500 leading-relaxed">
              Real-time Google Maps directions and city transit estimates for two-wheelers, cars, and walking from anywhere in Bhopal.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-[#E8E2D5] space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
            <h4 className="text-base font-serif font-bold text-[#2D4739]">
              5. Group Outing Polls
            </h4>
            <p className="text-xs text-gray-500 leading-relaxed">
              Create an outing, share the link via WhatsApp, and let everyone vote on shortlisted cafes to pick the winner collectively.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-[#E8E2D5] space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="text-base font-serif font-bold text-[#2D4739]">
              Data Accuracy Guarantee
            </h4>
            <p className="text-xs text-gray-500 leading-relaxed">
              We never fabricate prices or place reviews. Verified menus are clearly distinguished and disclaimers are transparently surfaced.
            </p>
          </div>
        </div>
      </div>

      {/* Call to action */}
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-[#2D4739] to-[#1E3327] text-white text-center space-y-4">
        <h3 className="text-2xl sm:text-3xl font-serif font-bold">
          Ready to plan your next Bhopal hangout?
        </h3>
        <p className="text-xs sm:text-sm text-gray-200 max-w-md mx-auto">
          Explore curated cafes or jump right into the Smart Budget Finder.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/explore"
            className="px-6 py-3 bg-white text-[#2D4739] rounded-xl text-xs font-bold hover:bg-gray-100 transition shadow"
          >
            Explore Cafes
          </Link>
          <Link
            href="/budget-finder"
            className="px-6 py-3 bg-[#EE7A65] text-white rounded-xl text-xs font-bold hover:bg-[#DE6B56] transition shadow"
          >
            Try Budget Finder
          </Link>
        </div>
      </div>
    </div>
  );
}
