import {
  Restaurant,
  BudgetFinderInput,
  BudgetRecommendation,
} from '@/types';

/**
 * Weights configuration for the recommendation algorithm
 */
export const ALGORITHM_WEIGHTS = {
  budget: 0.40,
  purpose: 0.20,
  location: 0.15,
  rating: 0.15,
  ambience: 0.10,
};

/**
 * Smart Budget Recommendation Engine
 * Analyzes spending capacity, occasion, locality, and dietary preferences
 * to rank places using a weighted multi-criteria decision model.
 */
export function getBudgetRecommendations(
  restaurants: Restaurant[],
  input: BudgetFinderInput
): BudgetRecommendation[] {
  const people = Math.max(1, input.numberOfPeople || 1);
  const totalBudget = Math.max(0, input.totalBudget || 0);
  const budgetPerPerson = totalBudget / people;

  // Filter out restaurants that strictly violate dietary constraints
  const eligiblePlaces = restaurants.filter((r) => {
    if (input.foodPreference === 'veg' && !r.dietaryOptions.pureVeg && !r.dietaryOptions.vegOptions) {
      return false;
    }
    if (input.foodPreference === 'vegan' && !r.dietaryOptions.veganAvailable) {
      return false;
    }
    if (input.foodPreference === 'jain' && !r.dietaryOptions.jainAvailable) {
      return false;
    }
    if (input.category && input.category !== 'all' && !r.categories.includes(input.category)) {
      return false;
    }
    return true;
  });

  const scoredRecommendations: BudgetRecommendation[] = eligiblePlaces.map((r) => {
    const costPerPerson = r.costPerPerson;
    const estimatedTotal = costPerPerson * people;
    const remaining = totalBudget - estimatedTotal;
    const isWithin = estimatedTotal <= totalBudget;

    // 1. Budget Score (40%)
    let budgetScore = 0;
    if (isWithin) {
      // Ideal match is between 70% and 100% of budget; very cheap places get slightly lower fit score
      const spendRatio = estimatedTotal / (totalBudget || 1);
      if (spendRatio >= 0.65 && spendRatio <= 1.0) {
        budgetScore = 100;
      } else {
        budgetScore = 75 + (spendRatio * 25);
      }
    } else {
      // Slightly over budget (within 20% stretch)
      const overRatio = (estimatedTotal - totalBudget) / (totalBudget || 1);
      if (overRatio <= 0.20) {
        budgetScore = Math.max(40, 80 - overRatio * 200);
      } else {
        budgetScore = Math.max(10, 40 - overRatio * 50);
      }
    }

    // 2. Purpose Score (20%)
    let purposeScore = 50;
    if (input.purpose && r.suitableFor.includes(input.purpose)) {
      purposeScore = 100;
    }

    // 3. Location Match (15%)
    let locationScore = 50;
    if (!input.location || input.location === 'All Locations') {
      locationScore = 80;
    } else if (
      r.locality.toLowerCase().includes(input.location.toLowerCase()) ||
      r.address.toLowerCase().includes(input.location.toLowerCase())
    ) {
      locationScore = 100;
    }

    // 4. Rating Score (15%)
    // Normalized: 4.0 -> 70, 5.0 -> 100
    const ratingScore = Math.min(100, Math.max(40, ((r.rating - 3.5) / 1.5) * 100));

    // 5. Ambience Match (10%)
    let ambienceScore = 50;
    if (input.ambience === 'any') {
      ambienceScore = 85;
    } else if (r.ambience.includes(input.ambience)) {
      ambienceScore = 100;
    }

    // Weighted Total Score (0-100)
    const compositeScore = Math.round(
      budgetScore * ALGORITHM_WEIGHTS.budget +
      purposeScore * ALGORITHM_WEIGHTS.purpose +
      locationScore * ALGORITHM_WEIGHTS.location +
      ratingScore * ALGORITHM_WEIGHTS.rating +
      ambienceScore * ALGORITHM_WEIGHTS.ambience
    );

    return {
      restaurant: r,
      budgetPerPerson: Math.round(budgetPerPerson),
      estimatedCostPerPerson: costPerPerson,
      estimatedTotalCost: estimatedTotal,
      remainingBudget: remaining,
      isWithinBudget: isWithin,
      compatibilityScore: Math.min(100, Math.max(10, compositeScore)),
      scoreBreakdown: {
        budgetScore: Math.round(budgetScore),
        purposeScore: Math.round(purposeScore),
        locationScore: Math.round(locationScore),
        ratingScore: Math.round(ratingScore),
        ambienceScore: Math.round(ambienceScore),
      },
      matchLabel: 'Good Option', // Will be labeled in grouping pass
    };
  });

  // Sort by composite compatibility score descending
  scoredRecommendations.sort((a, b) => b.compatibilityScore - a.compatibilityScore);

  if (scoredRecommendations.length === 0) {
    return [];
  }

  // Label specific standout matches
  // Top match
  if (scoredRecommendations[0].isWithinBudget) {
    scoredRecommendations[0].matchLabel = 'Best Match';
  }

  // Find cheapest within budget
  const withinBudget = scoredRecommendations.filter((s) => s.isWithinBudget);
  if (withinBudget.length > 0) {
    const cheapest = [...withinBudget].sort(
      (a, b) => a.estimatedTotalCost - b.estimatedTotalCost
    )[0];
    if (cheapest !== scoredRecommendations[0]) {
      cheapest.matchLabel = 'Cheapest';
    }
  }

  // Find highest rated
  const highestRated = [...scoredRecommendations].sort(
    (a, b) => b.restaurant.rating - a.restaurant.rating
  )[0];
  if (highestRated && highestRated !== scoredRecommendations[0]) {
    highestRated.matchLabel = 'Highest Rated';
  }

  // Find stretch / slightly over budget options
  scoredRecommendations.forEach((item) => {
    if (!item.isWithinBudget && item.estimatedTotalCost <= totalBudget * 1.25) {
      item.matchLabel = 'Slightly Above Budget';
    }
  });

  return scoredRecommendations;
}
