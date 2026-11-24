'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  CameraOff,
  Coffee,
  Utensils,
  Building2,
  Sparkles,
  TreePine,
  CheckCircle2,
} from 'lucide-react';
import { RestaurantPhoto, PhotoCategory } from '@/types';

interface RestaurantImageProps {
  photo?: RestaurantPhoto | string;
  alt: string;
  category?: PhotoCategory;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  priority?: boolean;
  sizes?: string;
  showAttribution?: boolean;
}

export function RestaurantImage({
  photo,
  alt,
  category = 'ambience',
  className = '',
  fill = true,
  width,
  height,
  priority = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
  showAttribution = false,
}: RestaurantImageProps) {
  const [hasError, setHasError] = useState(false);

  // Parse photo object - Never assume a raw string URL is verified authentic
  const photoObj: RestaurantPhoto | null = typeof photo === 'string'
    ? {
        id: 'legacy',
        url: photo,
        category,
        isVerifiedAuthentic: false,
      }
    : photo || null;

  const isAuthentic = Boolean(photoObj?.isVerifiedAuthentic && photoObj?.url && !hasError);
  const imageUrl = photoObj?.url;

  // Category Icon Resolver
  const getCategoryIcon = (cat?: PhotoCategory) => {
    switch (cat) {
      case 'exterior':
        return Building2;
      case 'interior':
      case 'seating':
        return Sparkles;
      case 'food':
        return Utensils;
      case 'ambience':
      default:
        return Coffee;
    }
  };

  const Icon = getCategoryIcon(photoObj?.category || category);

  // If no authentic photo is verified, render the honest, premium WhereTo? placeholder
  if (!isAuthentic || !imageUrl) {
    return (
      <div
        className={`relative w-full h-full min-h-[160px] bg-gradient-to-br from-[#FAF6EE] via-[#F5F0E4] to-[#EAE3D2] border border-[#E0D7C5] flex flex-col items-center justify-center p-4 text-center select-none overflow-hidden ${className}`}
      >
        {/* Subtle decorative background ring */}
        <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-[#7E9F88]/10 blur-xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-32 h-32 rounded-full bg-[#EE7A65]/10 blur-xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center space-y-2 max-w-[200px]">
          <div className="w-11 h-11 rounded-2xl bg-white/80 shadow-sm border border-[#E5DEC9] flex items-center justify-center text-[#587561]">
            <Icon className="w-5 h-5 text-[#587561]" />
          </div>

          <div className="space-y-0.5">
            <span className="text-[11px] font-bold text-[#2D4739] tracking-tight block">
              Photo not available
            </span>
            <span className="text-[10px] text-gray-500 font-medium leading-tight block">
              Awaiting authentic photo verification
            </span>
          </div>

          {category && (
            <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-white/90 text-[#7E9F88] border border-[#E0D7C5]">
              {category}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {fill ? (
        <Image
          src={imageUrl}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          onError={() => setHasError(true)}
          className="object-cover transition-transform duration-500"
        />
      ) : (
        <Image
          src={imageUrl}
          alt={alt}
          width={width || 600}
          height={height || 400}
          priority={priority}
          sizes={sizes}
          onError={() => setHasError(true)}
          className="object-cover"
        />
      )}

      {/* Attribution Overlay when requested and authentic */}
      {showAttribution && photoObj?.attribution && (
        <div className="absolute bottom-2 left-2 z-10 bg-black/50 backdrop-blur-md px-2 py-0.5 rounded-md text-[9px] text-white/90 flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          <span>Photo: {photoObj.attribution.photographer || photoObj.attribution.source}</span>
        </div>
      )}
    </div>
  );
}
