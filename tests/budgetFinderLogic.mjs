export const ALGORITHM_WEIGHTS = {
  budget: 0.40,
  purpose: 0.20,
  location: 0.15,
  rating: 0.15,
  ambience: 0.10,
};

export function getBudgetRecommendations(restaurants, input) {
  const people = Math.max(1, input.numberOfPeople || 1);
  const totalBudget = Math.max(0, input.totalBudget || 0);
  const budgetPerPerson = totalBudget / people;

  const eligiblePlaces = restaurants.filter((r) => {
    if (input.foodPreference === 'veg' && !r.dietaryOptions.pureVeg && !r.dietaryOptions.vegOptions) {
      return false;
    }
    if (input.category && input.category !== 'all' && !r.categories.includes(input.category)) {
      return false;
    }
    return true;
  });

  const scoredRecommendations = eligiblePlaces.map((r) => {
    const costPerPerson = r.costPerPerson;
    const estimatedTotal = costPerPerson * people;
    const remaining = totalBudget - estimatedTotal;
    const isWithin = estimatedTotal <= totalBudget;

    let budgetScore = 0;
    if (isWithin) {
      const spendRatio = estimatedTotal / (totalBudget || 1);
      if (spendRatio >= 0.65 && spendRatio <= 1.0) {
        budgetScore = 100;
      } else {
        budgetScore = 75 + (spendRatio * 25);
      }
    } else {
      const overRatio = (estimatedTotal - totalBudget) / (totalBudget || 1);
      budgetScore = Math.max(10, 80 - overRatio * 200);
    }

    let purposeScore = 50;
    if (input.purpose && r.suitableFor.includes(input.purpose)) purposeScore = 100;

    let locationScore = 50;
    if (!input.location || input.location === 'All Locations') {
      locationScore = 80;
    } else if (r.locality.toLowerCase().includes(input.location.toLowerCase())) {
      locationScore = 100;
    }

    const ratingScore = Math.min(100, Math.max(40, ((r.rating - 3.5) / 1.5) * 100));

    let ambienceScore = 50;
    if (input.ambience === 'any') ambienceScore = 85;
    else if (r.ambience.includes(input.ambience)) ambienceScore = 100;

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
      compatibilityScore: compositeScore,
      matchLabel: 'Good Option',
    };
  });

  scoredRecommendations.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
  return scoredRecommendations;
}
