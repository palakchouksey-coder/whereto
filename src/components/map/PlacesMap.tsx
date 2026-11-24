'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Restaurant, Coordinates } from '@/types';
import { MapPin, Star, Navigation, ArrowRight, X } from 'lucide-react';
import { getGoogleMapsNavigationUrl } from '@/lib/navigation';
import { RestaurantImage } from '@/components/ui/RestaurantImage';

interface PlacesMapProps {
  restaurants: Restaurant[];
  userLocation?: Coordinates;
  selectedRestaurantId?: string;
  onSelectRestaurant?: (id: string) => void;
}

export function PlacesMap({
  restaurants,
  userLocation,
  selectedRestaurantId,
  onSelectRestaurant,
}: PlacesMapProps) {
  const [activePlace, setActivePlace] = useState<Restaurant | null>(
    restaurants.find((r) => r.id === selectedRestaurantId) || null
  );

  // Map bounding coordinates for Bhopal
  // Center roughly at 23.23, 77.42
  const minLat = 23.16;
  const maxLat = 23.27;
  const minLng = 77.37;
  const maxLng = 77.47;

  // Transform coordinates to 0-100% SVG viewport
  const getCoordinatesPercent = (lat: number, lng: number) => {
    const x = ((lng - minLng) / (maxLng - minLng)) * 100;
    const y = ((maxLat - lat) / (maxLat - minLat)) * 100; // inverted Y
    return {
      x: Math.max(5, Math.min(95, x)),
      y: Math.max(5, Math.min(95, y)),
    };
  };

  return (
    <div className="relative w-full h-[520px] rounded-3xl overflow-hidden bg-[#EAE5D9] border border-[#D5CCBA] shadow-inner flex flex-col">
      {/* Map Header / Locality Labels */}
      <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl shadow-sm border border-[#E0D8C7] flex items-center gap-2">
        <MapPin className="w-4 h-4 text-[#EE7A65]" />
        <span className="text-xs font-bold text-[#2D4739]">Bhopal Metro Explorer Map</span>
        <span className="text-[11px] text-gray-500 font-medium">({restaurants.length} places marked)</span>
      </div>

      {/* SVG Stylized Interactive Map Background */}
      <div className="relative flex-1 w-full h-full overflow-hidden">
        {/* Subtle Map Roads & Lakes Decor */}
        <svg
          className="absolute inset-0 w-full h-full opacity-40 pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#D3CABB" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />

          {/* Bhopal Upper Lake (Bada Talab) abstraction */}
          <path
            d="M 50,50 Q 180,90 280,180 T 160,340 Q 60,300 30,160 Z"
            fill="#B5D4E3"
            opacity="0.6"
          />
          <text x="120" y="210" fill="#4B779A" fontSize="12" fontWeight="600" opacity="0.7">
            Upper Lake (Bada Talab)
          </text>

          {/* VIP Road & Link Road lines */}
          <path
            d="M 120,40 Q 260,180 440,240 T 780,380"
            fill="none"
            stroke="#C7BCAB"
            strokeWidth="3.5"
            strokeDasharray="6 3"
          />
          <path
            d="M 380,20 Q 420,220 540,480"
            fill="none"
            stroke="#C7BCAB"
            strokeWidth="3"
          />
        </svg>

        {/* Bhopal Locality Annotations */}
        <div className="absolute top-[28%] left-[70%] text-[11px] font-bold text-[#6D8A74] tracking-wide uppercase pointer-events-none">
          MP Nagar
        </div>
        <div className="absolute top-[55%] left-[64%] text-[11px] font-bold text-[#6D8A74] tracking-wide uppercase pointer-events-none">
          Arera Colony
        </div>
        <div className="absolute top-[35%] left-[42%] text-[11px] font-bold text-[#6D8A74] tracking-wide uppercase pointer-events-none">
          New Market
        </div>
        <div className="absolute top-[78%] left-[54%] text-[11px] font-bold text-[#6D8A74] tracking-wide uppercase pointer-events-none">
          Kolar Road
        </div>
        <div className="absolute top-[72%] left-[78%] text-[11px] font-bold text-[#6D8A74] tracking-wide uppercase pointer-events-none">
          Bawadiya Kalan
        </div>
        <div className="absolute top-[22%] left-[34%] text-[11px] font-bold text-[#6D8A74] tracking-wide uppercase pointer-events-none">
          Shamla Hills
        </div>

        {/* User Location Marker */}
        {userLocation && (
          <div
            style={{
              left: `${getCoordinatesPercent(userLocation.lat, userLocation.lng).x}%`,
              top: `${getCoordinatesPercent(userLocation.lat, userLocation.lng).y}%`,
            }}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20"
          >
            <div className="relative flex items-center justify-center">
              <span className="animate-ping absolute inline-flex h-6 w-6 rounded-full bg-blue-400 opacity-75" />
              <div className="w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-lg" />
            </div>
            <div className="mt-1 px-2 py-0.5 bg-blue-900 text-white text-[10px] rounded-md font-bold whitespace-nowrap shadow">
              You are here
            </div>
          </div>
        )}

        {/* Restaurant Pins */}
        {restaurants.map((place) => {
          const { x, y } = getCoordinatesPercent(
            place.coordinates.lat,
            place.coordinates.lng
          );
          const isSelected = activePlace?.id === place.id;

          return (
            <button
              key={place.id}
              onClick={() => {
                setActivePlace(place);
                if (onSelectRestaurant) onSelectRestaurant(place.id);
              }}
              style={{ left: `${x}%`, top: `${y}%` }}
              className={`absolute transform -translate-x-1/2 -translate-y-1/2 z-20 group transition-all duration-300 ${
                isSelected ? 'scale-125 z-30' : 'hover:scale-110'
              }`}
            >
              <div
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold shadow-lg border transition ${
                  isSelected
                    ? 'bg-[#2D4739] text-white border-white ring-4 ring-[#7E9F88]/40'
                    : 'bg-white text-[#2D4739] border-[#D5CCBA] hover:bg-[#FDFBF7]'
                }`}
              >
                <MapPin
                  className={`w-3.5 h-3.5 ${
                    isSelected ? 'text-[#EE7A65] fill-[#EE7A65]' : 'text-[#7E9F88]'
                  }`}
                />
                <span className="max-w-[110px] truncate">{place.name}</span>
                <span className="text-[10px] opacity-80 flex items-center">
                  ★{place.rating}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Place Preview Card Overlay */}
      {activePlace && (
        <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-96 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-[#D5CCBA] z-40 animate-slide-up">
          <button
            onClick={() => setActivePlace(null)}
            className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 p-1"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex gap-3.5">
            <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-[#FAF6EE] shrink-0 border border-[#E0D7C5]">
              <RestaurantImage
                photo={activePlace.coverPhoto}
                alt={activePlace.name}
                category="ambience"
                fill
                sizes="80px"
                className="w-full h-full"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7E9F88]">
                  {activePlace.locality}
                </span>
                <span className="text-[10px] text-gray-400">•</span>
                <div className="flex items-center text-[10px] font-bold text-emerald-700">
                  <Star className="w-3 h-3 fill-emerald-600 text-emerald-600 mr-0.5" />
                  {activePlace.rating} ({activePlace.reviewCount})
                </div>
              </div>

              <h4 className="text-sm font-bold font-serif text-[#2D4739] truncate mt-0.5">
                {activePlace.name}
              </h4>

              <p className="text-[11px] text-gray-500 truncate mt-0.5">
                {activePlace.tagline}
              </p>

              <div className="text-xs font-semibold text-[#EE7A65] mt-1">
                ₹{activePlace.costForTwo} for two
              </div>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
            <Link
              href={`/places/${activePlace.id}`}
              className="flex-1 py-1.5 px-3 bg-[#2D4739] text-white text-xs font-semibold rounded-xl text-center hover:bg-[#1E3327] transition flex items-center justify-center gap-1"
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <a
              href={getGoogleMapsNavigationUrl(activePlace.name, activePlace.coordinates)}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1.5 px-3 bg-[#FEF7D2] text-[#8F720E] text-xs font-semibold rounded-xl hover:bg-[#FBEA8D] transition flex items-center gap-1"
            >
              <Navigation className="w-3.5 h-3.5 text-[#EE7A65]" />
              <span>Navigate</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
