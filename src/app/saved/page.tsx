'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Heart,
  MapPin,
  Star,
  Navigation,
  Receipt,
  Trash2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useSavedPlaces } from '@/lib/useSavedPlaces';
import { useAuth } from '@/lib/useAuth';
import { getGoogleMapsNavigationUrl } from '@/lib/navigation';
import { AuthModal } from '@/components/ui/AuthModal';
import { RestaurantImage } from '@/components/ui/RestaurantImage';

export default function SavedPlacesPage() {
  const { savedRestaurants, toggleSave, isLoaded } = useSavedPlaces();
  const { user } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E8E2D5]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EE7A65]">
            <Heart className="w-4 h-4 fill-[#EE7A65]" />
            <span>Wishlist & Collections</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif font-black text-[#2D4739] mt-1">
            Saved Places
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Your personal shortlist of Bhopal cafes and dining destinations.
          </p>
        </div>

        {/* Sync Status Banner */}
        {user?.isGuest && (
          <div className="p-3 bg-[#FAF6EE] rounded-2xl border border-[#E5DEC9] flex items-center justify-between gap-3 text-xs">
            <span className="text-gray-600">
              ⚡ Saved locally in your browser.
            </span>
            <button
              onClick={() => setAuthModalOpen(true)}
              className="text-[#587561] font-bold underline hover:text-[#2D4739]"
            >
              Sign in to sync across devices
            </button>
          </div>
        )}
      </div>

      {savedRestaurants.length === 0 ? (
        <div className="p-16 text-center rounded-3xl bg-white border border-[#E8E2D5] space-y-4 max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-[#FCE9DF] text-[#A64528] flex items-center justify-center mx-auto">
            <Heart className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-serif font-bold text-[#2D4739]">
            No saved places yet
          </h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            As you explore cafes and restaurants in MP Nagar, Arera Colony, and across Bhopal, tap the heart icon on any card to save it here.
          </p>
          <div className="pt-2">
            <Link
              href="/explore"
              className="px-6 py-3 bg-[#2D4739] text-white rounded-xl text-xs font-bold hover:bg-[#1E3327] transition inline-flex items-center gap-2"
            >
              <span>Explore Bhopal Cafes</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedRestaurants.map((restaurant) => (
            <div
              key={restaurant.id}
              className="card-warm rounded-3xl overflow-hidden flex flex-col justify-between bg-white border border-[#E8E2D5]"
            >
              <div>
                {/* Photo */}
                <div className="relative h-52 w-full bg-[#FAF6EE] overflow-hidden">
                  <RestaurantImage
                    photo={restaurant.coverPhoto}
                    alt={restaurant.name}
                    category="ambience"
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="w-full h-full"
                  />
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-[#2D4739] z-10 border border-[#E0D7C5]">
                    {restaurant.locality}
                  </div>

                  <button
                    onClick={() => toggleSave(restaurant.id)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white text-[#EE7A65] flex items-center justify-center shadow"
                    title="Remove from saved"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
                      {restaurant.rating} ({restaurant.reviewCount})
                    </span>
                    <span className="text-gray-500 font-medium">
                      ₹{restaurant.costForTwo} for two
                    </span>
                  </div>

                  <Link
                    href={`/places/${restaurant.id}`}
                    className="text-lg font-serif font-bold text-[#2D4739] hover:text-[#587561] transition block line-clamp-1"
                  >
                    {restaurant.name}
                  </Link>

                  <p className="text-xs text-gray-500 line-clamp-2">
                    {restaurant.tagline}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="p-5 pt-0 flex items-center gap-2">
                <Link
                  href={`/places/${restaurant.id}`}
                  className="flex-1 py-2 px-3 text-center bg-[#2D4739] hover:bg-[#1E3327] text-white text-xs font-semibold rounded-xl transition"
                >
                  View Details
                </Link>

                <a
                  href={getGoogleMapsNavigationUrl(restaurant.name, restaurant.coordinates)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 border border-[#D5CCBA] text-[#2D4739] hover:bg-[#FAF6EE] rounded-xl transition"
                  title="Navigate"
                >
                  <Navigation className="w-4 h-4 text-[#EE7A65]" />
                </a>

                <Link
                  href={`/split-bill?restaurant=${encodeURIComponent(restaurant.name)}`}
                  className="p-2 border border-[#D5CCBA] text-[#2D4739] hover:bg-[#FAF6EE] rounded-xl transition"
                  title="Split bill here"
                >
                  <Receipt className="w-4 h-4 text-[#7E9F88]" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </div>
  );
}
