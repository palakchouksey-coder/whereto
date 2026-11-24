import { Restaurant, Category, Coordinates } from '@/types';
import { BHOPAL_RESTAURANTS } from '@/data/bhopalPlaces';
import { OSM_BHOPAL_PLACES } from '@/data/osmBhopalPlaces';
import { calculateHaversineDistance, BHOPAL_CENTER } from '@/lib/navigation';

export interface SearchPlacesOptions {
  query?: string;
  locality?: string;
  category?: Category | 'all';
  radiusKm?: number;
  center?: Coordinates;
  minRating?: number;
  maxCost?: number;
  openNow?: boolean;
  pureVeg?: boolean;
  page?: number;
  limit?: number;
}

export interface SearchPlacesResponse {
  results: (Restaurant & { distanceKm: number })[];
  totalCount: number;
  page: number;
  totalPages: number;
  hasMore: boolean;
  attribution: {
    osm: string;
    license: string;
    osmUrl: string;
  };
}

// In-memory cache for Overpass & search results (1-hour TTL)
interface CacheEntry {
  timestamp: number;
  data: Restaurant[];
}
const MEMORY_CACHE = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

// Overpass API public endpoints in order of preference
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

/**
 * Builds an Overpass QL query for food & dining around a coordinate
 */
function buildOverpassQuery(lat: number, lng: number, radiusMeters: number): string {
  return `[out:json][timeout:15];(node["amenity"~"restaurant|cafe|fast_food|food_court|ice_cream|pub|bar"](around:${radiusMeters},${lat},${lng});way["amenity"~"restaurant|cafe|fast_food|food_court|ice_cream|pub|bar"](around:${radiusMeters},${lat},${lng});node["shop"~"bakery|pastry|coffee|confectionery"](around:${radiusMeters},${lat},${lng}););out center tags 40;`;
}

/**
 * Query live Overpass API with multi-endpoint fallback, timeout, and graceful failure
 */
export async function queryOverpassLive(
  lat: number,
  lng: number,
  radiusKm: number
): Promise<Restaurant[]> {
  const cacheKey = `overpass_${lat.toFixed(3)}_${lng.toFixed(3)}_${radiusKm}`;
  const cached = MEMORY_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  const radiusMeters = Math.min(Math.max(radiusKm * 1000, 500), 10000);
  const ql = buildOverpassQuery(lat, lng, radiusMeters);

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'WhereToApp/1.0 (https://whereto.app; support@whereto.app)',
        },
        body: 'data=' + encodeURIComponent(ql),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (res.ok) {
        const json = await res.json();
        if (json.elements && Array.isArray(json.elements)) {
          const parsed = parseOverpassElements(json.elements);
          MEMORY_CACHE.set(cacheKey, { timestamp: Date.now(), data: parsed });
          return parsed;
        }
      }
    } catch {
      // Endpoint timed out or returned error, try next mirror
      continue;
    }
  }

  // If live Overpass servers are all congested or down, return empty array to fall back to cached OSM places
  return [];
}

/**
 * Parses raw OpenStreetMap Overpass elements into clean Restaurant models
 */
function parseOverpassElements(elements: any[]): Restaurant[] {
  const places: Restaurant[] = [];
  const seenIds = new Set<string>();

  for (const el of elements) {
    const tags = el.tags || {};
    const name = tags.name || tags['name:en'];
    if (!name || name.trim().length < 2) continue;

    const lat = el.lat ?? el.center?.lat;
    const lng = el.lon ?? el.center?.lon;
    if (!lat || !lng) continue;

    const id = `osm-${el.type || 'node'}-${el.id}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const categories = inferCategories(tags);
    const locality = tags['addr:suburb'] || tags['addr:neighbourhood'] || 'Bhopal';
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + `-${el.id}`;

    places.push({
      id,
      osmId: el.id,
      name: name.trim(),
      slug,
      tagline: `Community mapped ${categories[0]} in ${locality}, Bhopal`,
      address: formatAddress(tags, locality),
      locality,
      city: 'Bhopal',
      coordinates: { lat, lng },
      rating: 0,
      reviewCount: 0,
      priceLevel: '₹',
      costForTwo: 0,
      costPerPerson: 0,
      categories,
      cuisines: [categories[0].replace('_', ' ')],
      ambience: ['Casual'],
      suitableFor: ['Casual outing', 'Friends hangout'],
      dietaryOptions: {
        pureVeg: Boolean(
          tags.vegetarian === 'only' ||
            tags.diet?.vegetarian === 'yes' ||
            name.toLowerCase().includes('pure veg') ||
            name.toLowerCase().includes('shakahari')
        ),
        vegOptions: true,
        nonVegOptions: false,
        jainAvailable: false,
        veganAvailable: false,
      },
      photos: [],
      openingHours: {
        openTime: tags.opening_hours ? tags.opening_hours.split('-')[0] || 'Hours not verified' : 'Hours not verified',
        closeTime: tags.opening_hours ? tags.opening_hours.split('-')[1] || 'Hours not verified' : 'Hours not verified',
        days: tags.opening_hours ? 'Verified on OSM' : 'Not verified',
        isOpenNow: false,
      },
      contactPhone: tags.phone || tags['contact:phone'] || 'Not listed',
      googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name + ' Bhopal')}`,
      menu: [],
      facilities: ['OpenStreetMap Verified Location'],
      isVerified: false,
      isPriceVerified: false,
      isRatingVerified: false,
      dataSource: 'openstreetmap',
      highlights: ['Real mapped venue on OpenStreetMap'],
    });
  }

  return places;
}

function inferCategories(tags: Record<string, string>): Category[] {
  const cats: Category[] = [];
  const amenity = tags.amenity || '';
  const shop = tags.shop || '';
  const cuisine = (tags.cuisine || '').toLowerCase();

  if (amenity === 'cafe' || shop === 'coffee') cats.push('cafe', 'coffee_shop');
  if (shop === 'bakery' || shop === 'pastry') cats.push('bakery', 'dessert');
  if (amenity === 'ice_cream' || shop === 'confectionery') cats.push('ice_cream', 'dessert');
  if (amenity === 'fast_food') cats.push('fast_food', 'street_food');
  if (cuisine.includes('pizza') || amenity === 'pizzeria') cats.push('pizzeria', 'fast_food');
  if (amenity === 'food_court') cats.push('food_court', 'restaurant');
  if (amenity === 'pub' || amenity === 'bar') cats.push('rooftop', 'restaurant');

  if (cats.length === 0 || amenity === 'restaurant') {
    cats.push('restaurant');
  }

  return Array.from(new Set(cats));
}

function formatAddress(tags: Record<string, string>, locality: string): string {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    locality,
    'Bhopal, MP',
  ].filter(Boolean);

  return parts.length > 2 ? parts.join(', ') : `${locality}, Bhopal, MP, India`;
}

/**
 * Deduplicate places across curated and OpenStreetMap sources.
 * Curated places take priority to retain verified pricing, menus, and authentic photos.
 */
export function deduplicatePlaces(
  curated: Restaurant[],
  osmPlaces: Restaurant[]
): Restaurant[] {
  const merged: Restaurant[] = [...curated];
  const seenNames = new Set(curated.map((c) => c.name.toLowerCase().trim()));

  for (const osm of osmPlaces) {
    const osmNorm = osm.name.toLowerCase().trim();

    // Check if place is already covered by a curated partner
    const isDuplicate = curated.some((c) => {
      const cNorm = c.name.toLowerCase().trim();
      const distance = calculateHaversineDistance(c.coordinates, osm.coordinates);
      // Same or similar name within 200m
      return (cNorm === osmNorm || cNorm.includes(osmNorm) || osmNorm.includes(cNorm)) && distance < 0.25;
    });

    if (!isDuplicate && !seenNames.has(osmNorm)) {
      seenNames.add(osmNorm);
      merged.push(osm);
    }
  }

  return merged;
}

/**
 * Master Discovery Search Function
 * Integrates Curated Places + OpenStreetMap Dataset + Live Overpass Fallback
 */
export async function searchAllPlaces(
  options: SearchPlacesOptions = {}
): Promise<SearchPlacesResponse> {
  const {
    query = '',
    locality = 'All',
    category = 'all',
    radiusKm = 10,
    center = BHOPAL_CENTER,
    minRating = 0,
    maxCost = 0,
    openNow = false,
    pureVeg = false,
    page = 1,
    limit = 12,
  } = options;

  // 1. Gather all places: Curated + Pre-seeded OSM + Optional Live Overpass
  const allCurated = [...BHOPAL_RESTAURANTS];
  const allOsmSeed = [...OSM_BHOPAL_PLACES];

  // Try live Overpass fetch if within 5km radius or querying specifically
  let liveOsmPlaces: Restaurant[] = [];
  try {
    liveOsmPlaces = await queryOverpassLive(center.lat, center.lng, radiusKm);
  } catch {
    liveOsmPlaces = [];
  }

  // Combine and deduplicate
  const combinedOsm = deduplicatePlaces([], [...liveOsmPlaces, ...allOsmSeed]);
  const allPlaces = deduplicatePlaces(allCurated, combinedOsm);

  // 2. Filter results
  const qClean = query.trim().toLowerCase();

  const filtered = allPlaces
    .map((place) => {
      const dist = calculateHaversineDistance(center, place.coordinates);
      return { ...place, distanceKm: dist };
    })
    .filter((place) => {
      // Query filter
      if (qClean) {
        const matchesName = place.name.toLowerCase().includes(qClean);
        const matchesLocality = place.locality.toLowerCase().includes(qClean);
        const matchesAddress = place.address.toLowerCase().includes(qClean);
        const matchesCuisine = place.cuisines.some((c) => c.toLowerCase().includes(qClean));
        const matchesCategory = place.categories.some((cat) => cat.toLowerCase().includes(qClean));
        if (!matchesName && !matchesLocality && !matchesAddress && !matchesCuisine && !matchesCategory) {
          return false;
        }
      }

      // Locality filter
      if (
        locality &&
        locality !== 'All' &&
        !place.locality.toLowerCase().includes(locality.toLowerCase()) &&
        !place.address.toLowerCase().includes(locality.toLowerCase())
      ) {
        return false;
      }

      // Category filter
      if (category !== 'all' && !place.categories.includes(category)) {
        return false;
      }

      // Radius filter
      if (radiusKm > 0 && place.distanceKm > radiusKm) {
        return false;
      }

      // Rating filter (only for rated places)
      if (minRating > 0 && place.rating > 0 && place.rating < minRating) {
        return false;
      }

      // Cost filter (only for places with verified costs)
      if (maxCost > 0 && place.costForTwo > 0 && place.costForTwo > maxCost) {
        return false;
      }

      // Open now filter
      if (openNow && !place.openingHours.isOpenNow) {
        return false;
      }

      // Pure Veg filter
      if (pureVeg && !place.dietaryOptions.pureVeg) {
        return false;
      }

      return true;
    });

  // 3. Sort by priority: Verified Partners first, then proximity
  filtered.sort((a, b) => {
    // Curated verified places float up slightly for complete menu data
    if (a.isVerified !== b.isVerified) {
      return a.isVerified ? -1 : 1;
    }
    // Proximity next
    return a.distanceKm - b.distanceKm;
  });

  // 4. Pagination
  const totalCount = filtered.length;
  const totalPages = Math.ceil(totalCount / limit) || 1;
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const startIndex = (currentPage - 1) * limit;
  const paginatedResults = filtered.slice(startIndex, startIndex + limit);

  return {
    results: paginatedResults,
    totalCount,
    page: currentPage,
    totalPages,
    hasMore: currentPage < totalPages,
    attribution: {
      osm: 'Map and place data © OpenStreetMap contributors',
      license: 'ODbL 1.0',
      osmUrl: 'https://www.openstreetmap.org/copyright',
    },
  };
}
