'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Wallet,
  Users,
  MapPin,
  Sparkles,
  ArrowRight,
  TrendingDown,
  Star,
  Receipt,
  Heart,
  Navigation,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { BHOPAL_RESTAURANTS, BHOPAL_LOCALITIES } from '@/data/bhopalPlaces';
import { getBudgetRecommendations } from '@/lib/budgetFinder';
import {
  SuitableOccasion,
  DietaryPreference,
  AmbienceTag,
  Category,
  BudgetFinderInput,
} from '@/types';
import { useSavedPlaces } from '@/lib/useSavedPlaces';
import { getGoogleMapsNavigationUrl } from '@/lib/navigation';
import { RestaurantImage } from '@/components/ui/RestaurantImage';

export default function BudgetFinderPage() {
  const { isSaved, toggleSave } = useSavedPlaces();

  // Form State
  const [totalBudget, setTotalBudget] = useState<number>(1000);
  const [numberOfPeople, setNumberOfPeople] = useState<number>(4);
  const [location, setLocation] = useState<string>('MP Nagar');
  const [purpose, setPurpose] = useState<SuitableOccasion>('Friends hangout');
  const [foodPreference, setFoodPreference] = useState<DietaryPreference>('no-pref');
  const [ambience, setAmbience] = useState<AmbienceTag | 'any'>('Aesthetic');
  const [category, setCategory] = useState<Category | 'all'>('cafe');

  // Purpose options
  const purposeOptions: SuitableOccasion[] = [
    'Friends hangout',
    'Date',
    'Birthday',
    'Family dinner',
    'Casual outing',
    'Celebration',
    'Study session',
    'Solo visit',
  ];

  // Dietary options
  const dietaryOptions: { label: string; value: DietaryPreference }[] = [
    { label: 'No Preference', value: 'no-pref' },
    { label: 'Vegetarian', value: 'veg' },
    { label: 'Non-Vegetarian', value: 'non-veg' },
    { label: 'Vegan', value: 'vegan' },
    { label: 'Jain Available', value: 'jain' },
  ];

  // Ambience options
  const ambienceOptions: (AmbienceTag | 'any')[] = [
    'Aesthetic',
    'Cozy',
    'Romantic',
    'Rooftop',
    'Luxury',
    'Peaceful',
    'Casual',
    'Outdoor seating',
    'any',
  ];

  // Category options
  const categoryOptions: { label: string; value: Category | 'all' }[] = [
    { label: 'All Types', value: 'all' },
    { label: 'Cafes', value: 'cafe' },
    { label: 'Rooftops', value: 'rooftop' },
    { label: 'Family Restaurants', value: 'family' },
    { label: 'Coffee Shops', value: 'coffee_shop' },
    { label: 'Bakeries', value: 'bakery' },
    { label: 'Fast Food', value: 'fast_food' },
    { label: 'Fine Dining', value: 'fine_dining' },
  ];

  const budgetPerPerson = Math.round(totalBudget / (numberOfPeople || 1));

  // Run Recommendation Algorithm
  const recommendations = useMemo(() => {
    const input: BudgetFinderInput = {
      location,
      totalBudget,
      numberOfPeople,
      purpose,
      category,
      foodPreference,
      ambience,
    };
    return getBudgetRecommendations(BHOPAL_RESTAURANTS, input);
  }, [
    totalBudget,
    numberOfPeople,
    location,
    purpose,
    category,
    foodPreference,
    ambience,
  ]);

  // Grouped results
  const bestMatch = recommendations.find((r) => r.matchLabel === 'Best Match') || recommendations[0];
  const cheapestOption = recommendations.find((r) => r.matchLabel === 'Cheapest');
  const highestRatedOption = recommendations.find((r) => r.matchLabel === 'Highest Rated');
  const stretchOptions = recommendations.filter((r) => r.matchLabel === 'Slightly Above Budget');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FEF7D2] text-[#8F720E] text-xs font-bold border border-[#FBEA8D]">
          <Sparkles className="w-4 h-4 text-[#EE7A65]" />
          <span>Intelligent Spending Capacity Analysis</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-serif font-black text-[#2D4739]">
          Smart Budget Finder
        </h1>
        <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
          &ldquo;I have ₹{totalBudget}, {numberOfPeople} friends and want an {ambience === 'any' ? 'aesthetic' : ambience.toLowerCase()} {category === 'all' ? 'place' : category} in {location}. Where should we go?&rdquo;
        </p>
      </div>

      {/* INTERACTIVE FORM CARD */}
      <div className="p-6 sm:p-10 rounded-3xl bg-white border border-[#E8E2D5] shadow-xl space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* 1. Total Budget */}
          <div className="space-y-2">
            <label className="flex items-center justify-between text-xs font-bold text-gray-700 uppercase tracking-wider">
              <span>Total Group Budget</span>
              <span className="text-[#2D4739] text-sm font-black font-serif">₹{totalBudget}</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-gray-400 font-bold text-sm">₹</span>
              <input
                type="number"
                min="200"
                step="100"
                value={totalBudget}
                onChange={(e) => setTotalBudget(Number(e.target.value))}
                className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-[#2D4739] focus:outline-none focus:ring-2 focus:ring-[#7E9F88]"
              />
            </div>
            {/* Quick Presets */}
            <div className="flex gap-1.5 pt-1">
              {[500, 1000, 1500, 2500].map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setTotalBudget(b)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition ${
                    totalBudget === b
                      ? 'bg-[#2D4739] text-white'
                      : 'bg-[#FAF6EE] text-gray-600 hover:bg-[#F2ECE1]'
                  }`}
                >
                  ₹{b}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Number of People */}
          <div className="space-y-2">
            <label className="flex items-center justify-between text-xs font-bold text-gray-700 uppercase tracking-wider">
              <span>Group Size</span>
              <span className="text-[#587561] text-sm font-bold">{numberOfPeople} people</span>
            </label>
            <div className="relative">
              <Users className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input
                type="number"
                min="1"
                max="30"
                value={numberOfPeople}
                onChange={(e) => setNumberOfPeople(Math.max(1, Number(e.target.value)))}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-[#2D4739] focus:outline-none focus:ring-2 focus:ring-[#7E9F88]"
              />
            </div>
            <div className="text-[11px] text-gray-500 font-medium pt-1">
              Per person budget: <strong className="text-[#2D4739]">₹{budgetPerPerson}</strong>
            </div>
          </div>

          {/* 3. Bhopal Locality */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Locality
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#7E9F88]"
              >
                <option value="All Locations">All Bhopal Areas</option>
                {BHOPAL_LOCALITIES.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 4. Purpose of Visit */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Occasion / Purpose
            </label>
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value as SuitableOccasion)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#7E9F88]"
            >
              {purposeOptions.map((occ) => (
                <option key={occ} value={occ}>
                  {occ}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Second Row: Category, Food Preference, Ambience */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-gray-100">
          {/* Restaurant Category */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category | 'all')}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#7E9F88]"
            >
              {categoryOptions.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Food Preference */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Food Preference
            </label>
            <select
              value={foodPreference}
              onChange={(e) => setFoodPreference(e.target.value as DietaryPreference)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#7E9F88]"
            >
              {dietaryOptions.map((dp) => (
                <option key={dp.value} value={dp.value}>
                  {dp.label}
                </option>
              ))}
            </select>
          </div>

          {/* Ambience */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Preferred Ambience
            </label>
            <select
              value={ambience}
              onChange={(e) => setAmbience(e.target.value as AmbienceTag | 'any')}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#7E9F88]"
            >
              {ambienceOptions.map((amb) => (
                <option key={amb} value={amb}>
                  {amb === 'any' ? 'Any Ambience' : amb}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Calculation Pill */}
        <div className="p-4 bg-[#FAF6EE] rounded-2xl border border-[#E5DEC9] flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#2D4739] text-white flex items-center justify-center font-bold">
              ₹
            </div>
            <div>
              <div className="font-bold text-[#2D4739]">
                Calculated Capacity: ₹{budgetPerPerson} / person
              </div>
              <div className="text-gray-500">
                Algorithm matches restaurants whose average cost fits comfortably within your budget
              </div>
            </div>
          </div>
          <div className="text-right">
            <span className="font-bold text-[#EE7A65]">
              {recommendations.length} suitable options found
            </span>
          </div>
        </div>
      </div>

      {/* RECOMMENDATION RESULTS */}
      <div className="space-y-8">
        <div className="flex items-center justify-between pb-4 border-b border-[#E8E2D5]">
          <div>
            <h2 className="text-2xl font-serif font-bold text-[#2D4739]">
              Ranked Recommendations
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Weighted by budget fit (40%), occasion (20%), location (15%), rating (15%), and ambience (10%).
            </p>
          </div>
        </div>

        {recommendations.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-white border border-[#E8E2D5] space-y-3">
            <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
            <h3 className="text-lg font-serif font-bold text-[#2D4739]">
              No places found for this strict combination
            </h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              Try increasing your total budget, selecting &apos;All Locations&apos;, or choosing &apos;Any Ambience&apos;.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Top Standout Recommendation Banner */}
            {bestMatch && (
              <div className="relative rounded-3xl bg-gradient-to-br from-[#FEF7D2]/60 via-white to-[#FCE9DF]/50 border-2 border-[#2D4739] p-6 sm:p-8 shadow-xl">
                <div className="absolute top-4 right-4">
                  <span className="px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider bg-[#2D4739] text-white shadow">
                    ★ Top Recommendation
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-4 h-56 rounded-2xl overflow-hidden bg-[#FAF6EE] relative">
                    <RestaurantImage
                      photo={bestMatch.restaurant.coverPhoto}
                      alt={bestMatch.restaurant.name}
                      category="ambience"
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="w-full h-full"
                    />
                  </div>

                  <div className="md:col-span-8 space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#7E9F88]">
                        {bestMatch.restaurant.locality}
                      </span>
                      <span className="text-gray-300">•</span>
                      <div className="flex items-center text-xs font-bold text-emerald-700">
                        <Star className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600 mr-0.5" />
                        {bestMatch.restaurant.rating} ({bestMatch.restaurant.reviewCount} reviews)
                      </div>
                    </div>

                    <h3 className="text-2xl font-serif font-bold text-[#2D4739]">
                      {bestMatch.restaurant.name}
                    </h3>

                    <p className="text-xs text-gray-600 leading-relaxed">
                      {bestMatch.restaurant.tagline}
                    </p>

                    {/* Compatibility Score Bar */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-[#2D4739]">Match Compatibility</span>
                        <span className="text-[#587561]">{bestMatch.compatibilityScore}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#7E9F88] to-[#2D4739] rounded-full"
                          style={{ width: `${bestMatch.compatibilityScore}%` }}
                        />
                      </div>
                    </div>

                    {/* Financial Summary */}
                    <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs">
                      <div className="p-2.5 bg-white rounded-xl border border-[#E5DEC9]">
                        <span className="text-[10px] text-gray-500 block">Est. Cost / Person</span>
                        <span className="font-bold text-[#2D4739] text-sm">
                          ₹{bestMatch.estimatedCostPerPerson}
                        </span>
                      </div>
                      <div className="p-2.5 bg-white rounded-xl border border-[#E5DEC9]">
                        <span className="text-[10px] text-gray-500 block">Total for {numberOfPeople}</span>
                        <span className="font-bold text-[#2D4739] text-sm">
                          ₹{bestMatch.estimatedTotalCost}
                        </span>
                      </div>
                      <div className="p-2.5 bg-white rounded-xl border border-[#E5DEC9]">
                        <span className="text-[10px] text-gray-500 block">Remaining Budget</span>
                        <span className="font-bold text-emerald-700 text-sm">
                          +₹{bestMatch.remainingBudget}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-3 flex flex-wrap items-center gap-3">
                      <Link
                        href={`/places/${bestMatch.restaurant.id}`}
                        className="px-5 py-2.5 bg-[#2D4739] text-white rounded-xl text-xs font-bold hover:bg-[#1E3327] transition flex items-center gap-1.5"
                      >
                        <span>View Details & Menu</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>

                      <Link
                        href={`/split-bill?restaurant=${encodeURIComponent(bestMatch.restaurant.name)}`}
                        className="px-4 py-2.5 bg-white border border-[#D5CCBA] text-[#2D4739] rounded-xl text-xs font-semibold hover:bg-[#FAF6EE] transition flex items-center gap-1.5"
                      >
                        <Receipt className="w-3.5 h-3.5 text-[#7E9F88]" />
                        <span>Pre-fill Bill Split</span>
                      </Link>

                      <a
                        href={getGoogleMapsNavigationUrl(bestMatch.restaurant.name, bestMatch.restaurant.coordinates)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 rounded-xl border border-[#D5CCBA] text-gray-700 hover:bg-[#FAF6EE] transition"
                        title="Directions"
                      >
                        <Navigation className="w-4 h-4 text-[#EE7A65]" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Grid of All Ranked Recommendations */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.slice(1).map((rec) => {
                const saved = isSaved(rec.restaurant.id);
                return (
                  <div
                    key={rec.restaurant.id}
                    className="card-warm rounded-3xl overflow-hidden flex flex-col justify-between bg-white border border-[#E8E2D5]"
                  >
                    <div>
                      {/* Photo & Badges */}
                      <div className="relative h-48 w-full bg-[#FAF6EE] overflow-hidden">
                        <RestaurantImage
                          photo={rec.restaurant.coverPhoto}
                          alt={rec.restaurant.name}
                          category="ambience"
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="w-full h-full"
                        />
                        <div className="absolute top-3 left-3 flex gap-1.5 z-10">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold shadow-sm ${
                              rec.isWithinBudget
                                ? 'bg-emerald-600 text-white'
                                : 'bg-amber-600 text-white'
                            }`}
                          >
                            {rec.isWithinBudget ? 'Within Budget' : 'Stretch Budget'}
                          </span>
                        </div>

                        <button
                          onClick={() => toggleSave(rec.restaurant.id)}
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-gray-700 flex items-center justify-center shadow"
                        >
                          <Heart
                            className={`w-4 h-4 ${saved ? 'text-[#EE7A65] fill-[#EE7A65]' : ''}`}
                          />
                        </button>

                        <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg text-white text-[11px] font-bold">
                          {rec.compatibilityScore}% Compatibility
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-5 space-y-3">
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>{rec.restaurant.locality}</span>
                          <div className="flex items-center font-bold text-emerald-700">
                            <Star className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600 mr-0.5" />
                            {rec.restaurant.rating}
                          </div>
                        </div>

                        <h4 className="text-base font-serif font-bold text-[#2D4739] line-clamp-1">
                          {rec.restaurant.name}
                        </h4>

                        {/* Breakdown pills */}
                        <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#FAF6EE] p-2.5 rounded-xl border border-[#E5DEC9]">
                          <div>
                            <span className="text-gray-500 block">Est. Cost / Person:</span>
                            <span className="font-bold text-[#2D4739]">
                              ₹{rec.estimatedCostPerPerson}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500 block">Group Total:</span>
                            <span className="font-bold text-[#2D4739]">
                              ₹{rec.estimatedTotalCost}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Actions */}
                    <div className="p-5 pt-0 flex items-center gap-2">
                      <Link
                        href={`/places/${rec.restaurant.id}`}
                        className="flex-1 py-2 px-3 text-center bg-[#2D4739] hover:bg-[#1E3327] text-white text-xs font-semibold rounded-xl transition"
                      >
                        View Details
                      </Link>
                      <Link
                        href={`/split-bill?restaurant=${encodeURIComponent(rec.restaurant.name)}`}
                        className="p-2 border border-[#D5CCBA] text-[#2D4739] hover:bg-[#FAF6EE] rounded-xl transition"
                        title="Split Bill"
                      >
                        <Receipt className="w-4 h-4 text-[#7E9F88]" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
