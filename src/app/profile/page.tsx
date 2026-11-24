'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  User,
  Heart,
  Users,
  MapPin,
  Utensils,
  Wallet,
  CheckCircle,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/lib/useAuth';
import { useSavedPlaces } from '@/lib/useSavedPlaces';
import { useOutings } from '@/lib/useOutings';
import { BHOPAL_LOCALITIES } from '@/data/bhopalPlaces';
import { DietaryPreference } from '@/types';
import { AuthModal } from '@/components/ui/AuthModal';

export default function ProfilePage() {
  const { user, signOut, updateProfile, isConfigured } = useAuth();
  const { savedRestaurants } = useSavedPlaces();
  const { outings } = useOutings();

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName || 'Bhopal Foodie');
  const [dietary, setDietary] = useState<DietaryPreference>(user?.dietaryPreference || 'no-pref');
  const [defaultLocality, setDefaultLocality] = useState('MP Nagar');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName,
      dietaryPreference: dietary,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E8E2D5]">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-[#2D4739] to-[#587561] text-white flex items-center justify-center font-serif font-black text-2xl shadow-md">
            {fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-serif font-bold text-[#2D4739]">
                {fullName}
              </h1>
              {user?.isGuest && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FAF6EE] text-gray-600 border border-[#E5DEC9]">
                  Guest Explorer
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              {user?.email || 'Local browsing mode (No account linked)'}
            </p>
          </div>
        </div>

        {user?.isGuest ? (
          <button
            onClick={() => setAuthModalOpen(true)}
            className="px-5 py-2.5 bg-[#2D4739] text-white rounded-xl text-xs font-bold hover:bg-[#1E3327] transition shadow-sm"
          >
            Sign In / Register
          </button>
        ) : (
          <button
            onClick={() => signOut()}
            className="flex items-center gap-1.5 px-4 py-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-xl text-xs font-semibold transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        )}
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Link
          href="/saved"
          className="p-5 rounded-3xl bg-white border border-[#E8E2D5] shadow-xs hover:border-[#7E9F88] transition group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FCE9DF] text-[#A64528] flex items-center justify-center">
              <Heart className="w-5 h-5 fill-[#EE7A65] text-[#EE7A65]" />
            </div>
            <div>
              <div className="text-2xl font-serif font-black text-[#2D4739]">
                {savedRestaurants.length}
              </div>
              <div className="text-xs text-gray-500 font-medium">Saved Places</div>
            </div>
          </div>
        </Link>

        <Link
          href="/outings"
          className="p-5 rounded-3xl bg-white border border-[#E8E2D5] shadow-xs hover:border-[#7E9F88] transition group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E8E3F5] text-[#584873] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-serif font-black text-[#2D4739]">
                {outings.length}
              </div>
              <div className="text-xs text-gray-500 font-medium">Group Outings</div>
            </div>
          </div>
        </Link>

        <div className="p-5 rounded-3xl bg-white border border-[#E8E2D5] shadow-xs col-span-2 sm:col-span-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FEF7D2] text-[#8F720E] flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#2D4739]">Bhopal, MP</div>
              <div className="text-xs text-gray-500 font-medium">Home City</div>
            </div>
          </div>
        </div>
      </div>

      {/* Preferences Form */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E8E2D5] shadow-sm space-y-6">
        <div>
          <h3 className="text-xl font-serif font-bold text-[#2D4739]">
            Outing & Dietary Preferences
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            These defaults are automatically pre-filled into the Smart Budget Finder and Split Bill tools.
          </p>
        </div>

        {savedSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>Preferences saved successfully!</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-gray-700 mb-1">Display Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#7E9F88]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Dietary Preference
              </label>
              <select
                value={dietary}
                onChange={(e) => setDietary(e.target.value as DietaryPreference)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none"
              >
                <option value="no-pref">No Preference</option>
                <option value="veg">Vegetarian</option>
                <option value="non-veg">Non-Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="jain">Jain</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Preferred Bhopal Locality
              </label>
              <select
                value={defaultLocality}
                onChange={(e) => setDefaultLocality(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none"
              >
                {BHOPAL_LOCALITIES.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#2D4739] hover:bg-[#1E3327] text-white rounded-xl text-xs font-bold transition shadow-sm"
            >
              Save Preferences
            </button>
          </div>
        </form>
      </div>

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </div>
  );
}
