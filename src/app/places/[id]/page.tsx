'use client';

import { useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Star,
  MapPin,
  Clock,
  Phone,
  Heart,
  Navigation,
  CheckCircle,
  Receipt,
  Share2,
  Users,
  Utensils,
  Sparkles,
  Info,
  ArrowLeft,
  Calendar,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import { BHOPAL_RESTAURANTS } from '@/data/bhopalPlaces';
import { OSM_BHOPAL_PLACES } from '@/data/osmBhopalPlaces';
import { useSavedPlaces } from '@/lib/useSavedPlaces';
import { getGoogleMapsNavigationUrl, estimateTravelTimes, calculateHaversineDistance, BHOPAL_CENTER } from '@/lib/navigation';
import { RestaurantImage } from '@/components/ui/RestaurantImage';
import { PhotoCategory } from '@/types';

export default function RestaurantDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const restaurant = useMemo(() => {
    const all = [...BHOPAL_RESTAURANTS, ...OSM_BHOPAL_PLACES];
    return all.find((r) => r.id === id || r.slug === id || String(r.osmId) === id);
  }, [id]);

  const { isSaved, toggleSave } = useSavedPlaces();
  const saved = restaurant ? isSaved(restaurant.id) : false;

  // Selected photo for gallery view
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);

  // Budget suitability calculator inputs
  const [userBudget, setUserBudget] = useState<number>(1000);
  const [userPeople, setUserPeople] = useState<number>(2);

  // Selected menu category tab
  const [activeMenuCategory, setActiveMenuCategory] = useState<string>('All');

  // Share notification
  const [copiedLink, setCopiedLink] = useState(false);

  if (!restaurant) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-serif font-bold text-[#2D4739]">Restaurant Not Found</h2>
        <p className="text-sm text-gray-500">
          The place you are looking for might have been moved or does not exist.
        </p>
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2D4739] text-white rounded-xl text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Explore</span>
        </Link>
      </div>
    );
  }

  // Budget calculations
  const perPersonBudget = userPeople > 0 ? userBudget / userPeople : 0;
  const estimatedCostForGroup = restaurant.costPerPerson * userPeople;
  const budgetDifference = userBudget - estimatedCostForGroup;
  const isWithinBudget = budgetDifference >= 0;

  // Travel time estimate
  const distanceKm = calculateHaversineDistance(BHOPAL_CENTER, restaurant.coordinates);
  const travelTimes = estimateTravelTimes(distanceKm);

  // Menu categories
  const menuCategories = ['All', ...new Set(restaurant.menu.map((m) => m.category))];
  const filteredMenuItems =
    activeMenuCategory === 'All'
      ? restaurant.menu
      : restaurant.menu.filter((m) => m.category === activeMenuCategory);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const directionsUrl = getGoogleMapsNavigationUrl(
    restaurant.name,
    restaurant.coordinates,
    restaurant.address
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Back button & Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-[#2D4739]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to places</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#D5CCBA] text-xs font-semibold text-gray-700 hover:bg-[#F7F4EC] transition"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{copiedLink ? 'Link Copied!' : 'Share'}</span>
          </button>

          <button
            onClick={() => toggleSave(restaurant.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
              saved
                ? 'bg-[#FCE9DF] border-[#F9D5C4] text-[#A64528]'
                : 'border-[#D5CCBA] text-gray-700 hover:bg-[#F7F4EC]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-[#EE7A65] text-[#EE7A65]' : ''}`} />
            <span>{saved ? 'Saved in Wishlist' : 'Save Place'}</span>
          </button>
        </div>
      </div>

      {/* HEADER SECTION: Name, Badges, Rating, Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E8E2D5]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#2D4739] text-white">
              {restaurant.locality}
            </span>
            {restaurant.isVerified ? (
              <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Verified Partner
              </span>
            ) : restaurant.dataSource === 'openstreetmap' ? (
              <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-white text-[#2D4739] border border-[#E5DEC9]">
                <MapPin className="w-3.5 h-3.5 text-[#7E9F88]" />
                OpenStreetMap Discovery
              </span>
            ) : null}
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#FAF6EE] text-gray-700 border border-[#E5DEC9]">
              {restaurant.costForTwo > 0 ? (
                `${restaurant.priceLevel} (₹${restaurant.costForTwo} for two)`
              ) : (
                <span className="italic text-gray-500">Price unverified</span>
              )}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif font-black text-[#2D4739]">
            {restaurant.name}
          </h1>

          <p className="text-sm sm:text-base text-gray-600 max-w-2xl leading-relaxed">
            {restaurant.tagline}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600 pt-1">
            {restaurant.rating > 0 ? (
              <div className="flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                <Star className="w-4 h-4 fill-emerald-600 text-emerald-600" />
                <span>{restaurant.rating}</span>
                <span className="opacity-70 font-normal">({restaurant.reviewCount} verified reviews)</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-gray-600 font-semibold bg-gray-100 px-2.5 py-1 rounded-lg border border-gray-200">
                <span>Unrated</span>
                <span className="opacity-70 font-normal">(Community mapped)</span>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-gray-400" />
              <span>{restaurant.address}</span>
            </div>
          </div>
        </div>

        {/* Big Action Buttons */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-none px-6 py-3.5 bg-[#EE7A65] hover:bg-[#DE6B56] text-white text-sm font-bold rounded-2xl shadow-md transition flex items-center justify-center gap-2"
          >
            <Navigation className="w-4 h-4" />
            <span>Get Directions</span>
          </a>

          <Link
            href={`/split-bill?restaurant=${encodeURIComponent(restaurant.name)}`}
            className="flex-1 sm:flex-none px-6 py-3.5 bg-[#2D4739] hover:bg-[#1E3327] text-white text-sm font-bold rounded-2xl shadow-md transition flex items-center justify-center gap-2"
          >
            <Receipt className="w-4 h-4" />
            <span>Split Bill Here</span>
          </Link>
        </div>
      </div>

      {/* AUTHENTIC PHOTO GALLERY */}
      <div className="space-y-4">
        {/* Main Photo Display */}
        <div className="relative h-72 sm:h-96 lg:h-[440px] w-full rounded-3xl overflow-hidden shadow-md bg-[#FAF6EE]">
          <RestaurantImage
            photo={restaurant.photos[selectedPhotoIndex] || restaurant.coverPhoto}
            alt={restaurant.name}
            category={restaurant.photos[selectedPhotoIndex]?.category || 'ambience'}
            fill
            priority
            showAttribution
            className="w-full h-full"
          />

          {/* Photo Counter and Caption */}
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none z-10">
            {restaurant.photos[selectedPhotoIndex]?.caption ? (
              <span className="bg-black/60 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-xl font-medium max-w-sm truncate pointer-events-auto">
                {restaurant.photos[selectedPhotoIndex].caption}
              </span>
            ) : <span />}

            <div className="flex items-center gap-2 pointer-events-auto">
              <span className="bg-black/60 backdrop-blur-md text-white text-xs font-semibold px-3 py-1.5 rounded-xl">
                Photo {selectedPhotoIndex + 1} of {restaurant.photos.length}
              </span>
              {restaurant.photos[selectedPhotoIndex]?.category && (
                <span className="bg-white/90 backdrop-blur-md text-[#2D4739] text-xs font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-xl border border-[#E0D7C5]">
                  {restaurant.photos[selectedPhotoIndex].category}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Verified Photo Source & Attribution Banner */}
        {restaurant.photos[selectedPhotoIndex]?.isVerifiedAuthentic && restaurant.photos[selectedPhotoIndex]?.attribution && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600 bg-white px-4 py-2.5 rounded-2xl border border-[#E8E2D5] shadow-2xs">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-bold text-[#2D4739]">Verified Original Photograph:</span>
              <span className="text-gray-800 font-medium">{restaurant.photos[selectedPhotoIndex].attribution?.source}</span>
              {restaurant.photos[selectedPhotoIndex].attribution?.license && (
                <span className="text-[11px] text-gray-500 font-normal">({restaurant.photos[selectedPhotoIndex].attribution.license})</span>
              )}
            </div>
            {restaurant.photos[selectedPhotoIndex].attribution?.sourceUrl && (
              <a
                href={restaurant.photos[selectedPhotoIndex].attribution.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2D4739] hover:text-[#EE7A65] font-semibold flex items-center gap-1 text-[11px] transition"
              >
                <span>Verified Source Link</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        )}

        {/* Thumbnail Selector */}
        {restaurant.photos.length > 1 && (
          <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
            {restaurant.photos.map((photo, idx) => (
              <button
                key={photo.id || idx}
                onClick={() => setSelectedPhotoIndex(idx)}
                className={`relative w-24 sm:w-32 h-16 sm:h-20 rounded-2xl overflow-hidden shrink-0 border-2 transition ${
                  selectedPhotoIndex === idx
                    ? 'border-[#2D4739] ring-2 ring-[#7E9F88]/50 shadow-md'
                    : 'border-[#E8E2D5] opacity-75 hover:opacity-100'
                }`}
              >
                <RestaurantImage
                  photo={photo}
                  alt={`${restaurant.name} photo ${idx + 1}`}
                  category={photo.category}
                  fill
                  sizes="128px"
                  className="w-full h-full"
                />
                <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase bg-black/60 text-white backdrop-blur-xs">
                  {photo.category}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 2-COLUMN GRID: Left details & Menu, Right Smart Budget Suitability & Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* LEFT COLUMN: Ambience, Highlights, Menu */}
        <div className="lg:col-span-7 space-y-10">
          {/* Ambience & Cuisines */}
          <div className="p-6 rounded-3xl bg-white border border-[#E8E2D5] space-y-4">
            <h3 className="text-lg font-serif font-bold text-[#2D4739]">
              Ambience & Vibe
            </h3>
            <div className="flex flex-wrap gap-2">
              {restaurant.ambience.map((amb) => (
                <span
                  key={amb}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#FCE9DF] text-[#A64528]"
                >
                  {amb}
                </span>
              ))}
            </div>

            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 pt-2">
              Suitable For
            </h4>
            <div className="flex flex-wrap gap-2">
              {restaurant.suitableFor.map((occ) => (
                <span
                  key={occ}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-[#E8E3F5] text-[#584873]"
                >
                  {occ}
                </span>
              ))}
            </div>

            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 pt-2">
              Key Highlights
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-700">
              {restaurant.highlights.map((hl) => (
                <li key={hl} className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{hl}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* MENU SECTION */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E8E2D5] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7E9F88]">
                  <Utensils className="w-4 h-4 text-[#EE7A65]" />
                  <span>{restaurant.menu.length > 0 ? 'On-Premise Verified Menu' : 'Menu Status'}</span>
                </div>
                <h3 className="text-2xl font-serif font-bold text-[#2D4739] mt-0.5">
                  Food & Beverages
                </h3>
              </div>

              {restaurant.menu.length > 0 && (
                <Link
                  href={`/split-bill?restaurant=${encodeURIComponent(restaurant.name)}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2D4739] text-white text-xs font-bold hover:bg-[#1E3327] transition shrink-0"
                >
                  <Receipt className="w-3.5 h-3.5" />
                  <span>Split these items</span>
                </Link>
              )}
            </div>

            {restaurant.menu.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-[#FAF6EE] border border-[#E5DEC9] space-y-3">
                <Utensils className="w-8 h-8 text-[#7E9F88] mx-auto" />
                <h4 className="text-base font-serif font-bold text-[#2D4739]">
                  Menu Items Awaiting Community Verification
                </h4>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">
                  This venue is a real place mapped on OpenStreetMap. WhereTo? never fabricates food items or menu prices. Items will appear once submitted and verified.
                </p>
                <div className="pt-2">
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2D4739] text-white text-xs font-bold hover:bg-[#1E3327] transition"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Get Directions to Venue</span>
                  </a>
                </div>
              </div>
            ) : (
              <>
                {/* Menu Category Filter Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-gray-100">
                  {menuCategories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveMenuCategory(cat)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition whitespace-nowrap ${
                        activeMenuCategory === cat
                          ? 'bg-[#2D4739] text-white shadow-sm'
                          : 'bg-[#FAF6EE] text-gray-600 hover:bg-[#F2ECE1]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Menu Items List */}
                <div className="divide-y divide-gray-100 space-y-3">
                  {filteredMenuItems.map((item) => (
                    <div
                      key={item.id}
                      className="pt-3 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          {item.isVeg ? (
                            <span className="w-4 h-4 border border-emerald-600 rounded flex items-center justify-center p-0.5" title="Vegetarian">
                              <span className="w-2 h-2 rounded-full bg-emerald-600" />
                            </span>
                          ) : (
                            <span className="w-4 h-4 border border-rose-600 rounded flex items-center justify-center p-0.5" title="Non-Vegetarian">
                              <span className="w-2 h-2 rounded-full bg-rose-600" />
                            </span>
                          )}
                          <span className="text-sm font-bold text-[#2D4739]">
                            {item.name}
                          </span>
                          {item.popular && (
                            <span className="px-2 py-0.2 rounded-md text-[10px] font-bold bg-[#FEF7D2] text-[#8F720E]">
                              Bestseller
                            </span>
                          )}
                        </div>
                        {item.description && (
                          <p className="text-xs text-gray-500">{item.description}</p>
                        )}
                        <span className="inline-block text-[10px] text-gray-400 font-medium">
                          Category: {item.category}
                        </span>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-sm font-serif font-bold text-[#2D4739]">
                          ₹{item.price}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Price Disclaimer */}
                <div className="p-3 bg-[#FAF6EE] rounded-2xl flex items-start gap-2.5 text-xs text-gray-500 border border-[#E5DEC9]">
                  <Info className="w-4 h-4 text-[#7E9F88] shrink-0 mt-0.5" />
                  <span>
                    Menu prices verified against restaurant menus. Taxes (GST ~5%) and standard service charges are added at the restaurant.
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Budget Suitability, Travel Times, Hours */}
        <div className="lg:col-span-5 space-y-8 sticky top-28">
          {/* SMART BUDGET SUITABILITY WIDGET */}
          <div className="p-6 rounded-3xl bg-white border border-[#E8E2D5] shadow-lg space-y-5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#FEF7D2] text-[#8F720E] flex items-center justify-center font-bold text-sm">
                ₹
              </div>
              <div>
                <h3 className="text-base font-serif font-bold text-[#2D4739]">
                  Smart Budget Suitability
                </h3>
                <p className="text-[11px] text-gray-500">
                  Check if this restaurant fits your spending plan
                </p>
              </div>
            </div>

            {/* Inputs: Budget & People */}
            {restaurant.costForTwo > 0 ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Total Budget (₹)
                    </label>
                    <input
                      type="number"
                      min="100"
                      step="50"
                      value={userBudget}
                      onChange={(e) => setUserBudget(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-bold text-[#2D4739] focus:outline-none focus:ring-2 focus:ring-[#7E9F88]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      People
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="30"
                      value={userPeople}
                      onChange={(e) => setUserPeople(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-bold text-[#2D4739] focus:outline-none focus:ring-2 focus:ring-[#7E9F88]"
                    />
                  </div>
                </div>

                {/* Calculation Verdict */}
                <div
                  className={`p-4 rounded-2xl border transition ${
                    isWithinBudget
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-sm">
                    <span>Status:</span>
                    <span className="flex items-center gap-1">
                      {isWithinBudget ? (
                        <>
                          <CheckCircle className="w-4 h-4 text-emerald-600" />
                          Within Budget
                        </>
                      ) : (
                        <>
                          <Info className="w-4 h-4 text-amber-600" />
                          Slightly Over Budget
                        </>
                      )}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-gray-700">
                    <div className="flex justify-between">
                      <span>Your budget / person:</span>
                      <span className="font-semibold">₹{Math.round(perPersonBudget)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Estimated cost / person:</span>
                      <span className="font-semibold">₹{restaurant.costPerPerson}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Estimated group total:</span>
                      <span className="font-semibold">₹{estimatedCostForGroup}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-gray-200 font-bold">
                      <span>{isWithinBudget ? 'Remaining budget:' : 'Budget stretch needed:'}</span>
                      <span className={isWithinBudget ? 'text-emerald-700' : 'text-rose-600'}>
                        {isWithinBudget ? `+₹${budgetDifference}` : `-₹${Math.abs(budgetDifference)}`}
                      </span>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-4 rounded-2xl bg-[#FAF6EE] border border-[#E5DEC9] text-center space-y-2">
                <span className="inline-block px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
                  Price Unverified
                </span>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Budget suitability calculations require confirmed menu prices. This venue is mapped via OpenStreetMap and does not have verified pricing yet.
                </p>
              </div>
            )}
          </div>

          {/* TRAVEL & ROUTE TIMES */}
          <div className="p-6 rounded-3xl bg-white border border-[#E8E2D5] space-y-4">
            <h4 className="text-sm font-serif font-bold text-[#2D4739] flex items-center gap-2">
              <Navigation className="w-4 h-4 text-[#EE7A65]" />
              <span>Travel Time from Bhopal Center</span>
            </h4>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 bg-[#FAF6EE] rounded-xl border border-[#E5DEC9]">
                <span className="block text-[10px] text-gray-500 font-bold uppercase">Two-Wheeler</span>
                <span className="text-sm font-bold text-[#2D4739] mt-0.5">
                  ~{travelTimes.twoWheelerMinutes} mins
                </span>
              </div>
              <div className="p-2.5 bg-[#FAF6EE] rounded-xl border border-[#E5DEC9]">
                <span className="block text-[10px] text-gray-500 font-bold uppercase">Car / Cab</span>
                <span className="text-sm font-bold text-[#2D4739] mt-0.5">
                  ~{travelTimes.drivingMinutes} mins
                </span>
              </div>
              <div className="p-2.5 bg-[#FAF6EE] rounded-xl border border-[#E5DEC9]">
                <span className="block text-[10px] text-gray-500 font-bold uppercase">Distance</span>
                <span className="text-sm font-bold text-[#587561] mt-0.5">
                  {distanceKm} km
                </span>
              </div>
            </div>

            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 bg-[#FEF7D2] text-[#8F720E] hover:bg-[#FBEA8D] rounded-xl text-xs font-bold text-center block transition"
            >
              Open Turn-by-Turn in Google Maps →
            </a>
          </div>

          {/* OPENING HOURS & CONTACT */}
          <div className="p-6 rounded-3xl bg-white border border-[#E8E2D5] space-y-4 text-xs">
            <h4 className="text-sm font-serif font-bold text-[#2D4739]">
              Restaurant Information
            </h4>

            <div className="space-y-2.5 text-gray-600">
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-gray-400" />
                <span>
                  Hours: {restaurant.openingHours.openTime} – {restaurant.openingHours.closeTime}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>Days: {restaurant.openingHours.days}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-gray-400" />
                <span>Contact: {restaurant.contactPhone}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100">
              <span className="font-semibold text-gray-700 block mb-2">Amenities:</span>
              <div className="flex flex-wrap gap-1.5">
                {restaurant.facilities.map((fac) => (
                  <span
                    key={fac}
                    className="px-2.5 py-1 bg-[#FAF6EE] rounded-lg text-[11px] text-gray-600 border border-[#E5DEC9]"
                  >
                    {fac}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
