import assert from 'node:assert';
import { calculateSplitBill, roundPaise } from '../src/lib/splitBill.ts';
import { getBudgetRecommendations } from '../src/lib/budgetFinder.ts';
import { calculateHaversineDistance, estimateTravelTimes, BHOPAL_CENTER } from '../src/lib/navigation.ts';
import { BHOPAL_RESTAURANTS } from '../src/data/bhopalPlaces.ts';
import { BillParticipant, SplitBillItem, BillAdjustment, BudgetFinderInput } from '../src/types/index.ts';

console.log('🧪 Starting WhereTo? Automated Test Suite...\n');

let totalTests = 0;
let passedTests = 0;

function runTest(name: string, fn: () => void) {
  totalTests++;
  try {
    fn();
    console.log(`  ✅ PASS: ${name}`);
    passedTests++;
  } catch (err: unknown) {
    console.error(`  ❌ FAIL: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

// ==============================================================================
// 1. SPLIT BILL ENGINE TESTS
// ==============================================================================
console.log('--- 1. Testing Split Bill Calculation Engine ---');

runTest('Single individual item split', () => {
  const participants: BillParticipant[] = [
    { id: 'p1', name: 'Aarav', dietaryPreference: 'veg' },
  ];
  const items: SplitBillItem[] = [
    { id: 'i1', name: 'Coffee', quantity: 1, unitPrice: 200, totalPrice: 200, dietaryType: 'veg', assignedParticipantIds: ['p1'] },
  ];
  const adjustments: BillAdjustment[] = [];

  const res = calculateSplitBill('Test Cafe', participants, items, adjustments);
  assert.strictEqual(res.grandTotal, 200);
  assert.strictEqual(res.participantSummaries[0].finalPayable, 200);
  assert.strictEqual(res.isReconciled, true);
});

runTest('Vegetarian vs Non-Vegetarian: Veg participants never pay for Non-Veg items', () => {
  const participants: BillParticipant[] = [
    { id: 'p1', name: 'Veg Friend 1', dietaryPreference: 'veg' },
    { id: 'p2', name: 'Veg Friend 2', dietaryPreference: 'veg' },
    { id: 'p3', name: 'Non-Veg Friend 1', dietaryPreference: 'non-veg' },
    { id: 'p4', name: 'Non-Veg Friend 2', dietaryPreference: 'non-veg' },
  ];

  const items: SplitBillItem[] = [
    // Shared Fries (all 4): ₹400 -> ₹100 each
    { id: 'i1', name: 'Fries', quantity: 1, unitPrice: 400, totalPrice: 400, dietaryType: 'veg', assignedParticipantIds: ['p1', 'p2', 'p3', 'p4'] },
    // Paneer Tikka (veg only): ₹300 -> ₹150 each for p1, p2
    { id: 'i2', name: 'Paneer Tikka', quantity: 1, unitPrice: 300, totalPrice: 300, dietaryType: 'veg', assignedParticipantIds: ['p1', 'p2'] },
    // Chicken Wings (non-veg only): ₹500 -> ₹250 each for p3, p4
    { id: 'i3', name: 'Chicken Wings', quantity: 1, unitPrice: 500, totalPrice: 500, dietaryType: 'non-veg', assignedParticipantIds: ['p3', 'p4'] },
  ];

  const adjustments: BillAdjustment[] = [];
  const res = calculateSplitBill('The Ten Suits', participants, items, adjustments);

  // Grand total = 400 + 300 + 500 = 1200
  assert.strictEqual(res.grandTotal, 1200);

  // p1 & p2: 100 (fries) + 150 (paneer) = 250
  assert.strictEqual(res.participantSummaries.find(s => s.participant.id === 'p1')?.finalPayable, 250);
  assert.strictEqual(res.participantSummaries.find(s => s.participant.id === 'p2')?.finalPayable, 250);

  // p3 & p4: 100 (fries) + 250 (chicken) = 350
  assert.strictEqual(res.participantSummaries.find(s => s.participant.id === 'p3')?.finalPayable, 350);
  assert.strictEqual(res.participantSummaries.find(s => s.participant.id === 'p4')?.finalPayable, 350);

  // Exact Sum = 250 + 250 + 350 + 350 = 1200
  const sumPayables = res.participantSummaries.reduce((sum, s) => sum + s.finalPayable, 0);
  assert.strictEqual(sumPayables, res.grandTotal);
  assert.strictEqual(res.isReconciled, true);
});

runTest('Proportional Taxes, Discounts and Tips with decimal rounding reconciliation', () => {
  const participants: BillParticipant[] = [
    { id: 'p1', name: 'Alice', dietaryPreference: 'veg' },
    { id: 'p2', name: 'Bob', dietaryPreference: 'non-veg' },
    { id: 'p3', name: 'Charlie', dietaryPreference: 'veg' },
  ];

  const items: SplitBillItem[] = [
    { id: 'i1', name: 'Pasta', quantity: 1, unitPrice: 333.33, totalPrice: 333.33, dietaryType: 'veg', assignedParticipantIds: ['p1'] },
    { id: 'i2', name: 'Steak', quantity: 1, unitPrice: 666.67, totalPrice: 666.67, dietaryType: 'non-veg', assignedParticipantIds: ['p2'] },
    { id: 'i3', name: 'Salad', quantity: 1, unitPrice: 250.00, totalPrice: 250.00, dietaryType: 'veg', assignedParticipantIds: ['p3'] },
  ];

  const adjustments: BillAdjustment[] = [
    { id: 'a1', type: 'gst', name: 'GST 5%', value: 5, isPercentage: true, allocationMethod: 'proportional' },
    { id: 'a2', type: 'discount', name: 'Discount', value: 75, isPercentage: false, allocationMethod: 'proportional' },
    { id: 'a3', type: 'tip', name: 'Tip', value: 50, isPercentage: false, allocationMethod: 'proportional' },
  ];

  const res = calculateSplitBill('Fine Bistro', participants, items, adjustments);

  // Assert sum of individual payables matches grandTotal to 0.00 rupees exactly!
  const sumPayables = roundPaise(res.participantSummaries.reduce((sum, s) => sum + s.finalPayable, 0));
  assert.strictEqual(sumPayables, res.grandTotal, `Sum ${sumPayables} must equal GrandTotal ${res.grandTotal}`);
  assert.strictEqual(res.isReconciled, true);
});

runTest('Unassigned items detection', () => {
  const participants: BillParticipant[] = [
    { id: 'p1', name: 'Aarav', dietaryPreference: 'veg' },
  ];
  const items: SplitBillItem[] = [
    { id: 'i1', name: 'Assigned Coffee', quantity: 1, unitPrice: 100, totalPrice: 100, dietaryType: 'veg', assignedParticipantIds: ['p1'] },
    { id: 'i2', name: 'Unassigned Dessert', quantity: 1, unitPrice: 150, totalPrice: 150, dietaryType: 'veg', assignedParticipantIds: [] },
  ];

  const res = calculateSplitBill('Test Cafe', participants, items, []);
  assert.strictEqual(res.unassignedItemsCount, 1);
  // Aarav should NOT be charged for unassigned dessert!
  assert.strictEqual(res.participantSummaries[0].finalPayable, 100);
});

// ==============================================================================
// 2. BUDGET FINDER ALGORITHM TESTS
// ==============================================================================
console.log('\n--- 2. Testing Smart Budget Finder Algorithm ---');

runTest('Budget: ₹500 for 2 people (₹250/person)', () => {
  const input: BudgetFinderInput = {
    location: '10 No. Market',
    totalBudget: 500,
    numberOfPeople: 2,
    purpose: 'Friends hangout',
    category: 'all',
    foodPreference: 'no-pref',
    ambience: 'any',
  };

  const recs = getBudgetRecommendations(BHOPAL_RESTAURANTS, input);
  assert(recs.length > 0, 'Recommendations should not be empty');
  assert.strictEqual(recs[0].budgetPerPerson, 250);

  // Sagar Gaire or Chai 34 should be ranked very high for ₹250/person
  const topPick = recs[0];
  assert(topPick.isWithinBudget, 'Top pick should be within budget');
  assert(topPick.estimatedCostPerPerson <= 250, 'Cost per person must be within budget');
});

runTest('Budget: ₹1,000 for 4 people in MP Nagar (₹250/person)', () => {
  const input: BudgetFinderInput = {
    location: 'MP Nagar',
    totalBudget: 1000,
    numberOfPeople: 4,
    purpose: 'Friends hangout',
    category: 'all',
    foodPreference: 'no-pref',
    ambience: 'any',
  };

  const recs = getBudgetRecommendations(BHOPAL_RESTAURANTS, input);
  assert(recs.length > 0);
  assert.strictEqual(recs[0].budgetPerPerson, 250);
});

runTest('Budget: ₹2,000 for 5 people (₹400/person)', () => {
  const input: BudgetFinderInput = {
    location: 'Arera Colony',
    totalBudget: 2000,
    numberOfPeople: 5,
    purpose: 'Date',
    category: 'cafe',
    foodPreference: 'veg',
    ambience: 'Aesthetic',
  };

  const recs = getBudgetRecommendations(BHOPAL_RESTAURANTS, input);
  assert(recs.length > 0);
  assert.strictEqual(recs[0].budgetPerPerson, 400);
  // Must respect foodPreference 'veg'
  recs.forEach(r => {
    assert(r.restaurant.dietaryOptions.pureVeg || r.restaurant.dietaryOptions.vegOptions);
  });
});

runTest('Zero participants edge case handling', () => {
  const input: BudgetFinderInput = {
    location: 'MP Nagar',
    totalBudget: 1000,
    numberOfPeople: 0,
    purpose: 'Casual outing',
    category: 'all',
    foodPreference: 'no-pref',
    ambience: 'any',
  };

  const recs = getBudgetRecommendations(BHOPAL_RESTAURANTS, input);
  // Algorithm must safely fallback to min 1 person
  assert(recs.length > 0);
  assert.strictEqual(recs[0].budgetPerPerson, 1000);
});

// ==============================================================================
// 3. NAVIGATION & LOCATION TESTS
// ==============================================================================
console.log('\n--- 3. Testing Navigation & Location Distance Engine ---');

runTest('Haversine distance between MP Nagar (DB City) and Arera Colony (Ten Suits)', () => {
  const dbCity = { lat: 23.2335, lng: 77.4322 };
  const tenSuits = { lat: 23.2185, lng: 77.4326 };

  const dist = calculateHaversineDistance(dbCity, tenSuits);
  assert(dist > 1.0 && dist < 3.0, `Expected distance ~1.7km, got ${dist}`);

  const travel = estimateTravelTimes(dist);
  assert(travel.twoWheelerMinutes >= 3);
  assert(travel.drivingMinutes >= 5);
  assert(travel.walkingMinutes > 15);
});

console.log(`\n🎉 Test Suite Finished: ${passedTests}/${totalTests} Tests Passed successfully!`);
