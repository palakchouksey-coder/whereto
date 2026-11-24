'use client';

import Link from 'next/link';
import {
  Star,
  MapPin,
  Heart,
  Navigation,
  CheckCircle,
  Receipt,
  Scale,
} from 'lucide-react';
import { Restaurant } from '@/types';
import { useSavedPlaces } from '@/lib/useSavedPlaces';
import { getGoogleMapsNavigationUrl } from '@/lib/navigation';
import { RestaurantImage } from './RestaurantImage';

interface RestaurantCardProps {
  restaurant: Restaurant;
  userDistanceKm?: number;
  showCompareOption?: boolean;
  isCompared?: boolean;
  onToggleCompare?: (restaurant: Restaurant) => void;
}

export function RestaurantCard({
  restaurant,
  userDistanceKm,
  showCompareOption = false,
  isCompared = false,
  onToggleCompare,
}: RestaurantCardProps) {
  const { isSaved, toggleSave } = useSavedPlaces();
  const saved = isSaved(restaurant.id);

  const directionsUrl = getGoogleMapsNavigationUrl(
    restaurant.name,
    restaurant.coordinates,
    restaurant.address
  );

  return (
    <div className="card-warm rounded-3xl overflow-hidden flex flex-col group relative bg-white border border-[#E8E2D5]">
      {/* Photo Container */}
      <div className="relative h-52 sm:h-56 w-full overflow-hidden bg-[#FAF6EE]">
        <RestaurantImage
          photo={restaurant.coverPhoto}
          alt={restaurant.name}
          category={restaurant.coverPhoto?.category || 'ambience'}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="w-full h-full group-hover:scale-105 transition-transform duration-500"
        />

        {/* Gradient Overlay for contrast only if authentic image is present */}
        {restaurant.coverPhoto?.isVerifiedAuthentic && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none" />
        )}

        {/* Authentic Photo Attribution Badge */}
        {restaurant.coverPhoto?.isVerifiedAuthentic && restaurant.coverPhoto.attribution && (
          <div className="absolute bottom-2.5 left-3 z-10 flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-black/70 text-white backdrop-blur-md border border-white/20 shadow-xs">
            <CheckCircle className="w-3 h-3 text-emerald-400 fill-emerald-950" />
            <span className="truncate max-w-[190px]">
              Photo: {restaurant.coverPhoto.attribution.source}
            </span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between z-10 pointer-events-none">
          <div className="flex items-center gap-1.5 pointer-events-auto">
            {restaurant.isVerified ? (
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-[#2D4739] backdrop-blur-md shadow-sm border border-[#E8E2D5]">
                <CheckCircle className="w-3 h-3 text-emerald-600 fill-emerald-100" />
                Verified
              </span>
            ) : restaurant.dataSource === 'openstreetmap' ? (
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/95 text-[#587561] backdrop-blur-md shadow-sm border border-[#E8E2D5]">
                <MapPin className="w-2.5 h-2.5 text-[#7E9F88]" />
                OSM Mapped
              </span>
            ) : null}
            {restaurant.dietaryOptions.pureVeg && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-700/90 text-white backdrop-blur-md">
                Pure Veg
              </span>
            )}
          </div>

          {/* Save Button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              toggleSave(restaurant.id);
            }}
            aria-label={saved ? 'Remove from saved' : 'Save restaurant'}
            className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-gray-700 flex items-center justify-center shadow-md backdrop-blur-md transition transform active:scale-90 pointer-events-auto border border-[#E8E2D5]"
          >
            <Heart
              className={`w-4 h-4 transition ${
                saved ? 'text-[#EE7A65] fill-[#EE7A65]' : 'text-gray-600'
              }`}
            />
          </button>
        </div>

        {/* Bottom Image Overlay Details */}
        <div className="absolute bottom-3 inset-x-3 flex items-end justify-between z-10 pointer-events-none">
          <div className="pointer-events-auto">
            <span
              className={`text-[11px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-md backdrop-blur-sm ${
                restaurant.coverPhoto?.isVerifiedAuthentic
                  ? 'text-white bg-black/50'
                  : 'text-[#2D4739] bg-white/90 border border-[#E0D7C5]'
              }`}
            >
              {restaurant.locality}
            </span>
            <div
              className={`text-xs mt-1 flex items-center gap-1 font-medium ${
                restaurant.coverPhoto?.isVerifiedAuthentic ? 'text-white/95' : 'text-gray-700'
              }`}
            >
              {restaurant.costForTwo > 0 ? (
                <>
                  <span>{restaurant.priceLevel}</span>
                  <span>•</span>
                  <span>₹{restaurant.costForTwo} for two</span>
                </>
              ) : (
                <span className="text-[11px] opacity-80 italic">Price not verified</span>
              )}
            </div>
          </div>

          {/* Rating Badge */}
          {restaurant.rating > 0 ? (
            <div className="flex items-center gap-1 bg-emerald-600 text-white px-2 py-1 rounded-xl text-xs font-bold shadow-sm pointer-events-auto">
              <Star className="w-3.5 h-3.5 fill-white" />
              <span>{restaurant.rating}</span>
              <span className="text-[10px] opacity-80">({restaurant.reviewCount})</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 bg-white/90 text-gray-600 px-2 py-0.5 rounded-lg text-[10px] font-semibold border border-gray-200 pointer-events-auto backdrop-blur-xs">
              <span>Unrated</span>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/places/${restaurant.id}`}
              className="text-lg font-serif font-bold text-[#2D4739] group-hover:text-[#587561] transition line-clamp-1"
            >
              {restaurant.name}
            </Link>
          </div>

          <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
            {restaurant.tagline}
          </p>

          {/* Ambience & Cuisine Badges */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {restaurant.ambience.slice(0, 2).map((amb) => (
              <span
                key={amb}
                className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#FCE9DF] text-[#A64528]"
              >
                {amb}
              </span>
            ))}
            {restaurant.cuisines.slice(0, 2).map((c) => (
              <span
                key={c}
                className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#E8E3F5] text-[#584873]"
              >
                {c}
              </span>
            ))}
          </div>

          {/* Distance and Location */}
          <div className="flex items-center justify-between text-xs text-gray-500 mt-4 pt-3 border-t border-[#F2ECE1]">
            <div className="flex items-center gap-1 truncate max-w-[70%]">
              <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <span className="truncate">{restaurant.address}</span>
            </div>
            {userDistanceKm !== undefined && (
              <span className="font-semibold text-[#587561] shrink-0">
                {userDistanceKm} km
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 pt-3 flex items-center gap-2">
          <Link
            href={`/places/${restaurant.id}`}
            className="flex-1 py-2 px-3 text-center text-xs font-semibold rounded-xl bg-[#2D4739] hover:bg-[#1E3327] text-white shadow-sm transition"
          >
            View Details
          </Link>

          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Directions in Google Maps"
            className="p-2 rounded-xl border border-[#D5CCBA] text-[#2D4739] hover:bg-[#F7F4EC] transition flex items-center justify-center"
          >
            <Navigation className="w-4 h-4 text-[#EE7A65]" />
          </a>

          <Link
            href={`/split-bill?restaurant=${encodeURIComponent(restaurant.name)}`}
            title="Split Bill with this Restaurant Menu"
            className="p-2 rounded-xl border border-[#D5CCBA] text-[#2D4739] hover:bg-[#F7F4EC] transition flex items-center justify-center"
          >
            <Receipt className="w-4 h-4 text-[#7E9F88]" />
          </Link>

          {showCompareOption && onToggleCompare && (
            <button
              onClick={() => onToggleCompare(restaurant)}
              title={isCompared ? 'Remove from comparison' : 'Add to compare'}
              className={`p-2 rounded-xl border transition flex items-center justify-center ${
                isCompared
                  ? 'bg-[#FEF7D2] border-[#FBEA8D] text-[#8F720E]'
                  : 'border-[#D5CCBA] text-gray-500 hover:bg-[#F7F4EC]'
              }`}
            >
              <Scale className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
