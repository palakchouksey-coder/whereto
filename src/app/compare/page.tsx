'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Scale,
  Star,
  MapPin,
  Check,
  X,
  Navigation,
  Receipt,
  Plus,
  Trash2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { BHOPAL_RESTAURANTS } from '@/data/bhopalPlaces';
import { Restaurant } from '@/types';
import { getGoogleMapsNavigationUrl } from '@/lib/navigation';
import { RestaurantImage } from '@/components/ui/RestaurantImage';

export default function ComparePage() {
  // Compare up to 3 restaurants
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'bhopal-ten-suits',
    'bhopal-natures-yard',
    'bhopal-cafe-amado',
  ]);

  const selectedRestaurants = selectedIds
    .map((id) => BHOPAL_RESTAURANTS.find((r) => r.id === id))
    .filter(Boolean) as Restaurant[];

  const availableToAdd = BHOPAL_RESTAURANTS.filter(
    (r) => !selectedIds.includes(r.id)
  );

  const addRestaurant = (id: string) => {
    if (selectedIds.length < 3 && !selectedIds.includes(id)) {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const removeRestaurant = (id: string) => {
    setSelectedIds(selectedIds.filter((item) => item !== id));
  };

  // Find best value & highest rated
  const highestRated = [...selectedRestaurants].sort((a, b) => b.rating - a.rating)[0];
  const lowestCost = [...selectedRestaurants].sort((a, b) => a.costForTwo - b.costForTwo)[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E8E2D5]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7E9F88]">
            <Scale className="w-4 h-4 text-[#EE7A65]" />
            <span>Side-by-Side Evaluation</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif font-black text-[#2D4739] mt-1">
            Compare Restaurants
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Compare up to 3 spots across rating, pricing, ambience, amenities, and dietary offerings.
          </p>
        </div>

        {/* Add more button */}
        {selectedIds.length < 3 && (
          <div className="flex items-center gap-2">
            <select
              onChange={(e) => {
                if (e.target.value) {
                  addRestaurant(e.target.value);
                  e.target.value = '';
                }
              }}
              defaultValue=""
              className="px-4 py-2.5 rounded-xl border border-gray-300 bg-white text-xs font-bold text-[#2D4739] focus:outline-none focus:ring-2 focus:ring-[#7E9F88]"
            >
              <option value="" disabled>
                + Add another place ({3 - selectedIds.length} slots left)
              </option>
              {availableToAdd.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.locality})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {selectedRestaurants.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-white border border-[#E8E2D5] space-y-4">
          <Scale className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="text-xl font-serif font-bold text-[#2D4739]">
            No restaurants selected for comparison
          </h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Select places from the explore page or choose from the dropdown above.
          </p>
          <button
            onClick={() => setSelectedIds(['bhopal-ten-suits', 'bhopal-natures-yard'])}
            className="px-5 py-2.5 bg-[#2D4739] text-white rounded-xl text-xs font-semibold"
          >
            Load Example Comparison
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto pb-4">
          <div className="min-w-[800px] bg-white rounded-3xl border border-[#E8E2D5] shadow-sm overflow-hidden">
            {/* Header Row: Photos, Names & Actions */}
            <div className="grid grid-cols-4 border-b border-[#E8E2D5] bg-[#FAF6EE]/50">
              <div className="p-5 font-bold text-xs uppercase tracking-wider text-gray-400 flex items-center">
                Places ({selectedRestaurants.length}/3)
              </div>
              {selectedRestaurants.map((r) => (
                <div key={r.id} className="p-5 border-l border-[#E8E2D5] space-y-3 relative group">
                  <button
                    onClick={() => removeRestaurant(r.id)}
                    className="absolute top-3 right-3 text-gray-400 hover:text-rose-600 p-1 bg-white/80 rounded-full"
                    title="Remove from comparison"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="relative w-full h-36 rounded-2xl overflow-hidden bg-[#FAF6EE] shadow-sm">
                    <RestaurantImage
                      photo={r.coverPhoto}
                      alt={r.name}
                      category="ambience"
                      fill
                      sizes="250px"
                      className="w-full h-full"
                    />
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#7E9F88]">
                      {r.locality}
                    </span>
                    <h3 className="text-base font-serif font-bold text-[#2D4739] leading-snug">
                      {r.name}
                    </h3>
                  </div>

                  {/* Highlights badge */}
                  {r.id === highestRated?.id && (
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FEF7D2] text-[#8F720E]">
                      ★ Highest Rated
                    </span>
                  )}
                  {r.id === lowestCost?.id && (
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      ₹ Best Budget Pick
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Metric 1: Rating & Reviews */}
            <div className="grid grid-cols-4 border-b border-gray-100 py-3.5 px-5 text-xs items-center">
              <span className="font-bold text-gray-500">Rating</span>
              {selectedRestaurants.map((r) => (
                <div key={r.id} className="pl-4 flex items-center gap-1.5 font-bold text-emerald-700">
                  <Star className="w-4 h-4 fill-emerald-600 text-emerald-600" />
                  <span>{r.rating} / 5.0</span>
                  <span className="text-gray-400 font-normal">({r.reviewCount})</span>
                </div>
              ))}
            </div>

            {/* Metric 2: Price for Two */}
            <div className="grid grid-cols-4 border-b border-gray-100 py-3.5 px-5 text-xs items-center bg-[#FAF6EE]/20">
              <span className="font-bold text-gray-500">Cost for Two</span>
              {selectedRestaurants.map((r) => (
                <div key={r.id} className="pl-4">
                  <span className="text-base font-serif font-black text-[#2D4739]">
                    ₹{r.costForTwo}
                  </span>
                  <span className="text-gray-400 ml-1">(~₹{r.costPerPerson}/person)</span>
                </div>
              ))}
            </div>

            {/* Metric 3: Ambience */}
            <div className="grid grid-cols-4 border-b border-gray-100 py-3.5 px-5 text-xs items-center">
              <span className="font-bold text-gray-500">Ambience</span>
              {selectedRestaurants.map((r) => (
                <div key={r.id} className="pl-4 flex flex-wrap gap-1">
                  {r.ambience.map((a) => (
                    <span
                      key={a}
                      className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#FCE9DF] text-[#A64528]"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              ))}
            </div>

            {/* Metric 4: Cuisines */}
            <div className="grid grid-cols-4 border-b border-gray-100 py-3.5 px-5 text-xs items-center bg-[#FAF6EE]/20">
              <span className="font-bold text-gray-500">Top Cuisines</span>
              {selectedRestaurants.map((r) => (
                <div key={r.id} className="pl-4 text-gray-700 leading-relaxed text-[11px]">
                  {r.cuisines.join(', ')}
                </div>
              ))}
            </div>

            {/* Metric 5: Dietary Suitability */}
            <div className="grid grid-cols-4 border-b border-gray-100 py-3.5 px-5 text-xs items-center">
              <span className="font-bold text-gray-500">Pure Veg Only?</span>
              {selectedRestaurants.map((r) => (
                <div key={r.id} className="pl-4 flex items-center gap-1">
                  {r.dietaryOptions.pureVeg ? (
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <Check className="w-4 h-4 text-emerald-600" /> Pure Veg
                    </span>
                  ) : (
                    <span className="text-gray-500 flex items-center gap-1">
                      <Check className="w-4 h-4 text-gray-400" /> Veg & Non-Veg
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Metric 6: Jain Options Available */}
            <div className="grid grid-cols-4 border-b border-gray-100 py-3.5 px-5 text-xs items-center bg-[#FAF6EE]/20">
              <span className="font-bold text-gray-500">Jain Food</span>
              {selectedRestaurants.map((r) => (
                <div key={r.id} className="pl-4">
                  {r.dietaryOptions.jainAvailable ? (
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <Check className="w-4 h-4 text-emerald-600" /> Available
                    </span>
                  ) : (
                    <span className="text-gray-400 flex items-center gap-1">
                      <X className="w-4 h-4 text-gray-300" /> Not verified
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Metric 7: Opening Hours */}
            <div className="grid grid-cols-4 border-b border-gray-100 py-3.5 px-5 text-xs items-center">
              <span className="font-bold text-gray-500">Timings</span>
              {selectedRestaurants.map((r) => (
                <div key={r.id} className="pl-4 text-gray-600">
                  {r.openingHours.openTime} – {r.openingHours.closeTime}
                </div>
              ))}
            </div>

            {/* Action Row */}
            <div className="grid grid-cols-4 p-5 bg-[#FAF6EE]/50 items-center">
              <span className="font-bold text-xs uppercase tracking-wider text-gray-400">
                Outing Actions
              </span>
              {selectedRestaurants.map((r) => (
                <div key={r.id} className="pl-4 space-y-2">
                  <Link
                    href={`/places/${r.id}`}
                    className="w-full py-2 bg-[#2D4739] hover:bg-[#1E3327] text-white text-xs font-bold rounded-xl text-center block transition shadow-sm"
                  >
                    View Details
                  </Link>

                  <a
                    href={getGoogleMapsNavigationUrl(r.name, r.coordinates)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2 bg-white border border-[#D5CCBA] text-[#2D4739] text-xs font-bold rounded-xl text-center flex items-center justify-center gap-1.5 hover:bg-[#F7F4EC] transition"
                  >
                    <Navigation className="w-3.5 h-3.5 text-[#EE7A65]" />
                    <span>Navigate</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
