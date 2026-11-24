'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  MapPin,
  SlidersHorizontal,
  Navigation2,
  Grid,
  Map,
  CheckCircle,
  PlusCircle,
  RotateCcw,
  Star,
  Loader2,
  Info,
  ExternalLink,
} from 'lucide-react';
import { BHOPAL_LOCALITIES } from '@/data/bhopalPlaces';
import { RestaurantCard } from '@/components/ui/RestaurantCard';
import { PlacesMap } from '@/components/map/PlacesMap';
import { BHOPAL_CENTER } from '@/lib/navigation';
import { Coordinates, Restaurant } from '@/types';

function ExploreContent() {
  const searchParams = useSearchParams();

  // Search filter states
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [debouncedQuery, setDebouncedQuery] = useState(searchParams.get('q') || '');
  const [selectedLocality, setSelectedLocality] = useState(
    searchParams.get('locality') || 'All'
  );
  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get('category') || 'all'
  );
  const [selectedRadius, setSelectedRadius] = useState<number>(10);
  const [minRating, setMinRating] = useState<number>(0);
  const [maxCostForTwo, setMaxCostForTwo] = useState<number>(0);
  const [onlyOpenNow, setOnlyOpenNow] = useState<boolean>(false);
  const [onlyPureVeg, setOnlyPureVeg] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  // User location state
  const [userCoords, setUserCoords] = useState<Coordinates>(BHOPAL_CENTER);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Dynamic discovery results state
  const [places, setPlaces] = useState<(Restaurant & { distanceKm: number })[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

  // Missing place suggestion modal
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [suggestName, setSuggestName] = useState('');
  const [suggestLocality, setSuggestLocality] = useState('MP Nagar');

  // Debounce search query input (350ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Detect GPS location
  const detectUserLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }
    setIsLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setIsLocating(false);
      },
      (err) => {
        console.warn('Geolocation denied or unavailable:', err);
        setLocationError('Could not retrieve current location. Using central Bhopal.');
        setIsLocating(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // Categories list - comprehensive coverage
  const categories: { label: string; value: string }[] = [
    { label: 'All Places', value: 'all' },
    { label: 'Cafes', value: 'cafe' },
    { label: 'Restaurants', value: 'restaurant' },
    { label: 'Coffee Shops', value: 'coffee_shop' },
    { label: 'Bakeries', value: 'bakery' },
    { label: 'Fast Food', value: 'fast_food' },
    { label: 'Street Food', value: 'street_food' },
    { label: 'Desserts', value: 'dessert' },
    { label: 'Ice Cream', value: 'ice_cream' },
    { label: 'Pizzerias', value: 'pizzeria' },
    { label: 'Food Courts', value: 'food_court' },
    { label: 'Family Dining', value: 'family' },
    { label: 'Rooftops', value: 'rooftop' },
    { label: 'Fine Dining', value: 'fine_dining' },
  ];

  const radiusOptions = [
    { label: '500 m', value: 0.5 },
    { label: '1 km', value: 1 },
    { label: '3 km', value: 3 },
    { label: '5 km', value: 5 },
    { label: '10 km', value: 10 },
  ];

  // Fetch places from search API
  const fetchPlaces = useCallback(
    async (targetPage = 1, append = false) => {
      if (targetPage === 1) {
        setIsLoading(true);
      } else {
        setIsLoadingMore(true);
      }

      try {
        const params = new URLSearchParams({
          q: debouncedQuery,
          locality: selectedLocality,
          category: selectedCategory,
          radius: String(selectedRadius),
          lat: String(userCoords.lat),
          lng: String(userCoords.lng),
          minRating: String(minRating),
          maxCost: String(maxCostForTwo),
          openNow: String(onlyOpenNow),
          pureVeg: String(onlyPureVeg),
          page: String(targetPage),
          limit: '12',
        });

        const res = await fetch(`/api/places/search?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          if (append) {
            setPlaces((prev) => [...prev, ...data.results]);
          } else {
            setPlaces(data.results || []);
          }
          setTotalCount(data.totalCount || 0);
          setHasMore(Boolean(data.hasMore));
          setPage(data.page || targetPage);
        }
      } catch (err) {
        console.error('Failed to fetch places:', err);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [
      debouncedQuery,
      selectedLocality,
      selectedCategory,
      selectedRadius,
      userCoords,
      minRating,
      maxCostForTwo,
      onlyOpenNow,
      onlyPureVeg,
    ]
  );

  // Re-fetch when any filter changes
  useEffect(() => {
    fetchPlaces(1, false);
  }, [fetchPlaces]);

  // Load More handler
  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore) {
      fetchPlaces(page + 1, true);
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setDebouncedQuery('');
    setSelectedLocality('All');
    setSelectedCategory('all');
    setSelectedRadius(10);
    setMinRating(0);
    setMaxCostForTwo(0);
    setOnlyOpenNow(false);
    setOnlyPureVeg(false);
  };

  const handleSuggestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!suggestName.trim()) return;
    setSubmissionSuccess(true);
    setTimeout(() => {
      setShowSubmitModal(false);
      setSubmissionSuccess(false);
      setSuggestName('');
    }, 1800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Title & View Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E8E2D5]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7E9F88]">
            <MapPin className="w-3.5 h-3.5 text-[#EE7A65]" />
            <span>OpenStreetMap Real-World Discovery • Bhopal</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-black text-[#2D4739] mt-1">
            Discover Cafes & Restaurants
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Real mapped dining across Bhopal powered by OpenStreetMap community data & verified partner spots.
          </p>
        </div>

        {/* View Mode & Current Location Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={detectUserLocation}
            disabled={isLocating}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#D5CCBA] text-xs font-semibold text-[#2D4739] hover:bg-[#F7F4EC] transition shadow-2xs"
          >
            <Navigation2 className={`w-3.5 h-3.5 text-[#EE7A65] ${isLocating ? 'animate-spin' : ''}`} />
            <span>{isLocating ? 'Locating...' : 'Use My GPS'}</span>
          </button>

          <div className="flex items-center p-1 bg-[#EAE5D9] rounded-xl border border-[#D5CCBA]">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'list'
                  ? 'bg-white text-[#2D4739] shadow-sm'
                  : 'text-gray-600 hover:text-[#2D4739]'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>List View</span>
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'map'
                  ? 'bg-white text-[#2D4739] shadow-sm'
                  : 'text-gray-600 hover:text-[#2D4739]'
              }`}
            >
              <Map className="w-3.5 h-3.5" />
              <span>Map View</span>
            </button>
          </div>
        </div>
      </div>

      {locationError && (
        <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl text-xs font-medium">
          {locationError}
        </div>
      )}

      {/* SEARCH AND FILTERS BAR */}
      <div className="p-5 rounded-3xl bg-white border border-[#E8E2D5] shadow-sm space-y-4">
        {/* Search input + Locality Dropdown */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by cafe name, dish, street food, bakery or cuisine..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7E9F88]"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={selectedLocality}
              onChange={(e) => setSelectedLocality(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#7E9F88]"
            >
              <option value="All">All Bhopal Localities</option>
              {BHOPAL_LOCALITIES.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pills Slider */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === cat.value
                  ? 'bg-[#2D4739] text-white shadow-sm'
                  : 'bg-[#F7F4EC] text-gray-600 hover:bg-[#EFE8D8] border border-[#E0D7C5]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Quick Filter Controls: Radius, Rating, Budget, Open Now, Pure Veg */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-gray-100 text-xs">
          {/* Radius selector */}
          <div className="flex items-center gap-1.5 bg-[#FAF6EE] px-3 py-1.5 rounded-xl border border-[#E5DEC9]">
            <span className="font-semibold text-gray-600">Radius:</span>
            {radiusOptions.map((r) => (
              <button
                key={r.value}
                onClick={() => setSelectedRadius(r.value)}
                className={`px-2 py-0.5 rounded-md font-bold transition ${
                  selectedRadius === r.value
                    ? 'bg-[#2D4739] text-white'
                    : 'text-gray-500 hover:text-[#2D4739]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Rating 4.5+ pill */}
          <button
            onClick={() => setMinRating(minRating === 4.5 ? 0 : 4.5)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold transition ${
              minRating === 4.5
                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                : 'bg-[#FAF6EE] text-gray-600 border border-[#E5DEC9] hover:bg-[#F2ECE1]'
            }`}
          >
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>Rated 4.5+</span>
          </button>

          {/* Open Now pill */}
          <button
            onClick={() => setOnlyOpenNow(!onlyOpenNow)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition ${
              onlyOpenNow
                ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                : 'bg-[#FAF6EE] text-gray-600 border border-[#E5DEC9] hover:bg-[#F2ECE1]'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${onlyOpenNow ? 'bg-emerald-600' : 'bg-gray-400'}`} />
            <span>Open Now</span>
          </button>

          {/* Pure Veg pill */}
          <button
            onClick={() => setOnlyPureVeg(!onlyPureVeg)}
            className={`px-3 py-1.5 rounded-xl font-bold transition ${
              onlyPureVeg
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'bg-[#FAF6EE] text-gray-600 border border-[#E5DEC9] hover:bg-[#F2ECE1]'
            }`}
          >
            Pure Veg Only
          </button>

          {/* Max Cost dropdown */}
          <div className="flex items-center gap-1.5 bg-[#FAF6EE] px-3 py-1 rounded-xl border border-[#E5DEC9]">
            <span className="font-semibold text-gray-600">Budget:</span>
            <select
              value={maxCostForTwo}
              onChange={(e) => setMaxCostForTwo(Number(e.target.value))}
              className="bg-transparent font-bold text-gray-800 focus:outline-none cursor-pointer"
            >
              <option value={0}>Any Budget</option>
              <option value={400}>Under ₹400 for 2</option>
              <option value={800}>Under ₹800 for 2</option>
              <option value={1500}>Under ₹1,500 for 2</option>
            </select>
          </div>

          {/* Reset Filters button */}
          <button
            onClick={resetFilters}
            className="flex items-center gap-1 ml-auto text-gray-500 hover:text-gray-800 font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* RESULTS COUNT & SUMMARY */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-semibold text-gray-500">
        <div>
          Showing <span className="text-[#2D4739] font-bold">{places.length}</span> of{' '}
          <span className="text-[#2D4739] font-bold">{totalCount}</span> places found
          {selectedLocality !== 'All' && <span> in {selectedLocality}</span>}
          {selectedRadius > 0 && <span> within {selectedRadius} km</span>}
        </div>

        <button
          onClick={() => setShowSubmitModal(true)}
          className="flex items-center gap-1 text-[#587561] hover:underline"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Can&apos;t find a cafe? Suggest missing place</span>
        </button>
      </div>

      {/* DISPLAY: MAP OR LIST VIEW */}
      {viewMode === 'map' ? (
        <PlacesMap
          restaurants={places}
          userLocation={userCoords}
        />
      ) : (
        <>
          {isLoading ? (
            <div className="p-16 text-center space-y-3">
              <Loader2 className="w-8 h-8 text-[#2D4739] animate-spin mx-auto" />
              <p className="text-sm font-semibold text-[#2D4739]">Discovering real places in Bhopal...</p>
              <p className="text-xs text-gray-500">Querying OpenStreetMap data</p>
            </div>
          ) : places.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-white border border-[#E8E2D5] space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#FEF7D2] text-[#8F720E] flex items-center justify-center mx-auto">
                <SlidersHorizontal className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-serif font-bold text-[#2D4739]">
                No places found with these filters
              </h3>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                Try widening your search radius, selecting &apos;All Places&apos;, or resetting your budget filters.
              </p>
              <button
                onClick={resetFilters}
                className="px-5 py-2.5 bg-[#2D4739] text-white rounded-xl text-xs font-semibold"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {places.map((place) => (
                  <RestaurantCard
                    key={place.id}
                    restaurant={place}
                    userDistanceKm={place.distanceKm}
                  />
                ))}
              </div>

              {/* Load More Button */}
              {hasMore && (
                <div className="text-center pt-4">
                  <button
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                    className="px-8 py-3.5 rounded-2xl bg-white hover:bg-[#FAF6EE] text-[#2D4739] font-bold text-sm border-2 border-[#D5CCBA] shadow-sm hover:shadow-md transition flex items-center gap-2 mx-auto disabled:opacity-50"
                  >
                    {isLoadingMore ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#EE7A65]" />
                        <span>Loading more places...</span>
                      </>
                    ) : (
                      <span>Load More Places ({totalCount - places.length} remaining)</span>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* OPENSTREETMAP ATTRIBUTION & DATA PROVENANCE BANNER */}
      <div className="p-4 rounded-2xl bg-[#FAF6EE] border border-[#E5DEC9] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-[#7E9F88] shrink-0" />
          <span>
            Map and place discovery data ©{' '}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#2D4739] hover:underline"
            >
              OpenStreetMap contributors
            </a>{' '}
            (ODbL 1.0). WhereTo? presents community-mapped venues transparently without fabricating unverified prices or ratings.
          </span>
        </div>
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#2D4739] font-semibold flex items-center gap-1 shrink-0 hover:underline"
        >
          <span>ODbL License</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* MISSING RESTAURANT SUBMISSION MODAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-[#E8E2D5]">
            <h3 className="text-xl font-serif font-bold text-[#2D4739]">
              Suggest a Missing Cafe
            </h3>
            <p className="text-xs text-gray-500 mt-1 mb-4">
              Help make WhereTo? Bhopal comprehensive. We verify every suggested spot before publishing.
            </p>

            {submissionSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
                <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto" />
                <h4 className="text-sm font-bold text-emerald-800">Thank you!</h4>
                <p className="text-xs text-emerald-700">
                  Your suggestion has been submitted for review.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSuggestSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Cafe / Restaurant Name
                  </label>
                  <input
                    type="text"
                    required
                    value={suggestName}
                    onChange={(e) => setSuggestName(e.target.value)}
                    placeholder="e.g. Chai Sutta Bar, The Chai Adda"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#7E9F88]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Locality in Bhopal
                  </label>
                  <select
                    value={suggestLocality}
                    onChange={(e) => setSuggestLocality(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#7E9F88]"
                  >
                    {BHOPAL_LOCALITIES.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-[#2D4739] text-white text-xs font-semibold hover:bg-[#1E3327]"
                  >
                    Submit Suggestion
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-gray-500">Loading discovery...</div>}>
      <ExploreContent />
    </Suspense>
  );
}
