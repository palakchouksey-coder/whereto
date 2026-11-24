export type PriceLevel = '₹' | '₹₹' | '₹₹₹' | '₹₹₹₹';

export type Category = 
  | 'cafe'
  | 'restaurant'
  | 'family'
  | 'fast_food'
  | 'bakery'
  | 'coffee_shop'
  | 'dessert'
  | 'rooftop'
  | 'fine_dining'
  | 'street_food'
  | 'ice_cream'
  | 'food_court'
  | 'pizzeria';

export type AmbienceTag = 
  | 'Aesthetic'
  | 'Cozy'
  | 'Romantic'
  | 'Rooftop'
  | 'Luxury'
  | 'Peaceful'
  | 'Casual'
  | 'Outdoor seating'
  | 'Garden'
  | 'Lively';

export type SuitableOccasion = 
  | 'Friends hangout'
  | 'Date'
  | 'Birthday'
  | 'Family dinner'
  | 'Casual outing'
  | 'Celebration'
  | 'Study session'
  | 'Solo visit'
  | 'Business meeting';

export type DietaryPreference = 'veg' | 'non-veg' | 'vegan' | 'jain' | 'no-pref';

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: 'Beverages' | 'Starters' | 'Mains' | 'Pizzas & Breads' | 'Desserts' | 'Combos';
  isVeg: boolean;
  isNonVeg?: boolean;
  isVegan?: boolean;
  isJain?: boolean;
  popular?: boolean;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export type PhotoCategory = 'exterior' | 'interior' | 'ambience' | 'food' | 'seating' | 'menu';

export interface RestaurantPhoto {
  id: string;
  url?: string; // Only populated when authentic, verified image is confirmed
  category: PhotoCategory;
  caption?: string;
  attribution?: {
    photographer?: string;
    source?: string;
    sourceUrl?: string;
    license?: string;
  };
  isVerifiedAuthentic: boolean;
  placePhotoReference?: string; // Future Google Places API Place Photos reference
}

export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  address: string;
  locality: string;
  city: string;
  pincode?: string;
  coordinates: Coordinates;
  rating: number;
  reviewCount: number;
  priceLevel: PriceLevel;
  costForTwo: number;
  costPerPerson: number;
  categories: Category[];
  cuisines: string[];
  ambience: AmbienceTag[];
  suitableFor: SuitableOccasion[];
  dietaryOptions: {
    pureVeg: boolean;
    vegOptions: boolean;
    nonVegOptions: boolean;
    jainAvailable: boolean;
    veganAvailable: boolean;
  };
  photos: RestaurantPhoto[];
  coverPhoto?: RestaurantPhoto;
  openingHours: {
    openTime: string;
    closeTime: string;
    days: string;
    isOpenNow: boolean;
  };
  contactPhone: string;
  googleMapsUrl: string;
  menu: MenuItem[];
  facilities: string[];
  isVerified: boolean;
  highlights: string[];
  dataSource?: 'curated' | 'openstreetmap' | 'google';
  osmId?: number | string;
  isPriceVerified?: boolean;
  isRatingVerified?: boolean;
  distanceKm?: number;
}

// Split Bill Types
export interface BillParticipant {
  id: string;
  name: string;
  dietaryPreference: DietaryPreference;
  avatarColor?: string;
  paid?: boolean;
}

export interface SplitBillItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  dietaryType: 'veg' | 'non-veg' | 'vegan' | 'other';
  category?: string;
  assignedParticipantIds: string[]; // List of participant IDs sharing this item
}

export interface BillAdjustment {
  id: string;
  type: 'gst' | 'service_charge' | 'discount' | 'packaging' | 'delivery' | 'tip';
  name: string;
  value: number; // Percentage or fixed amount
  isPercentage: boolean;
  allocationMethod: 'proportional' | 'equal';
}

export interface ParticipantSummary {
  participant: BillParticipant;
  consumedItems: {
    item: SplitBillItem;
    shareQuantity: number;
    shareCost: number;
  }[];
  itemSubtotal: number;
  taxContribution: number;
  discountDeduction: number;
  tipContribution: number;
  serviceChargeContribution: number;
  otherChargesContribution: number;
  finalPayable: number; // Exactly rounded to 2 decimals / paise
}

export interface BillCalculationResult {
  restaurantName: string;
  itemsSubtotal: number;
  totalTax: number;
  totalDiscount: number;
  totalTip: number;
  totalServiceCharge: number;
  totalOtherCharges: number;
  grandTotal: number;
  participantSummaries: ParticipantSummary[];
  unassignedItemsCount: number;
  isReconciled: boolean;
}

// Budget Finder Types
export interface BudgetFinderInput {
  location: string;
  totalBudget: number;
  numberOfPeople: number;
  purpose: SuitableOccasion;
  category?: Category | 'all';
  foodPreference: DietaryPreference;
  ambience: AmbienceTag | 'any';
}

export interface BudgetRecommendation {
  restaurant: Restaurant;
  budgetPerPerson: number;
  estimatedCostPerPerson: number;
  estimatedTotalCost: number;
  remainingBudget: number;
  isWithinBudget: boolean;
  compatibilityScore: number; // 0 to 100
  scoreBreakdown: {
    budgetScore: number;
    purposeScore: number;
    locationScore: number;
    ratingScore: number;
    ambienceScore: number;
  };
  matchLabel: 'Best Match' | 'Cheapest' | 'Highest Rated' | 'Best Ambience' | 'Slightly Above Budget' | 'Good Option';
}

// Outing Planner Types
export interface OutingPlan {
  id: string;
  title: string;
  date: string;
  time: string;
  locality: string;
  targetBudget: number;
  organizerName: string;
  organizerId?: string;
  shortlistedRestaurants: Restaurant[];
  votes: Record<string, string[]>; // restaurantId -> array of voter names/IDs
  winningRestaurantId?: string;
  status: 'planning' | 'voting' | 'decided';
  createdAt: string;
}

// Comparison Types
export interface ComparisonResult {
  restaurants: Restaurant[];
  bestValueId: string;
  highestRatedId: string;
  budgetFriendlyId: string;
}
