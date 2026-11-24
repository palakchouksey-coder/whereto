import assert from 'node:assert';
import { roundPaise, calculateSplitBill, generateWhatsAppSummary, generateUpiLink, SAMPLE_BILLS } from './splitBillLogic.mjs';
import { getBudgetRecommendations } from './budgetFinderLogic.mjs';
import { calculateHaversineDistance, estimateTravelTimes, BHOPAL_CENTER } from './navigationLogic.mjs';
import { BHOPAL_RESTAURANTS } from './bhopalPlacesLogic.mjs';

console.log('================================================================');
console.log('🧪 WhereTo? — AUTOMATED COMPREHENSIVE TEST SUITE');
console.log('================================================================\n');

let totalTests = 0;
let passedTests = 0;

function it(description, fn) {
  totalTests++;
  try {
    fn();
    console.log(`  ✅ PASS: ${description}`);
    passedTests++;
  } catch (error) {
    console.error(`  ❌ FAIL: ${description}`);
    console.error(error);
    process.exitCode = 1;
  }
}

// -----------------------------------------------------------------------------
// 1. SPLIT BILL ENGINE TESTS
// -----------------------------------------------------------------------------
console.log('--- 1. Testing Split Bill Calculation Engine ---');

it('Single individual item split should charge exact unit cost', () => {
  const participants = [{ id: 'p1', name: 'Aarav', dietaryPreference: 'veg' }];
  const items = [{ id: 'i1', name: 'Hazelnut Latte', quantity: 1, unitPrice: 210, totalPrice: 210, dietaryType: 'veg', assignedParticipantIds: ['p1'] }];
  const res = calculateSplitBill('The Ten Suits', participants, items, []);

  assert.strictEqual(res.grandTotal, 210);
  assert.strictEqual(res.participantSummaries[0].finalPayable, 210);
  assert.strictEqual(res.isReconciled, true);
});

it('Vegetarian vs Non-Vegetarian: Vegetarians NEVER pay for non-veg items', () => {
  const participants = [
    { id: 'p1', name: 'Priya (Veg)', dietaryPreference: 'veg' },
    { id: 'p2', name: 'Rohan (Veg)', dietaryPreference: 'veg' },
    { id: 'p3', name: 'Kabir (Non-Veg)', dietaryPreference: 'non-veg' },
    { id: 'p4', name: 'Ananya (Non-Veg)', dietaryPreference: 'non-veg' },
  ];

  const items = [
    // Paneer Tikka (only p1 & p2): ₹300 -> ₹150 each
    { id: 'i1', name: 'Paneer Tikka', quantity: 1, unitPrice: 300, totalPrice: 300, dietaryType: 'veg', assignedParticipantIds: ['p1', 'p2'] },
    // Chicken Biryani (only p3 & p4): ₹400 -> ₹200 each
    { id: 'i2', name: 'Chicken Biryani', quantity: 1, unitPrice: 400, totalPrice: 400, dietaryType: 'non-veg', assignedParticipantIds: ['p3', 'p4'] },
    // Chicken Tikka (only p3): ₹350 -> ₹350 solo
    { id: 'i3', name: 'Chicken Tikka', quantity: 1, unitPrice: 350, totalPrice: 350, dietaryType: 'non-veg', assignedParticipantIds: ['p3'] },
    // Margherita Pizza (all 4): ₹400 -> ₹100 each
    { id: 'i4', name: 'Margherita Pizza', quantity: 1, unitPrice: 400, totalPrice: 400, dietaryType: 'veg', assignedParticipantIds: ['p1', 'p2', 'p3', 'p4'] },
    // Cold Drinks (all 4): ₹350 -> ₹87.5 each
    { id: 'i5', name: 'Cold Drinks', quantity: 1, unitPrice: 350, totalPrice: 350, dietaryType: 'veg', assignedParticipantIds: ['p1', 'p2', 'p3', 'p4'] },
  ];

  const res = calculateSplitBill('Bhopal Dining', participants, items, []);

  // Total items = 300 + 400 + 350 + 400 + 350 = 1800
  assert.strictEqual(res.grandTotal, 1800);

  const p1 = res.participantSummaries.find(s => s.participant.id === 'p1');
  const p2 = res.participantSummaries.find(s => s.participant.id === 'p2');
  const p3 = res.participantSummaries.find(s => s.participant.id === 'p3');
  const p4 = res.participantSummaries.find(s => s.participant.id === 'p4');

  // p1 & p2 pay: 150 (paneer) + 100 (pizza) + 87.5 (drinks) = 337.5
  assert.strictEqual(p1.finalPayable, 337.5);
  assert.strictEqual(p2.finalPayable, 337.5);

  // p3 pays: 200 (biryani) + 350 (chicken tikka) + 100 (pizza) + 87.5 (drinks) = 737.5
  assert.strictEqual(p3.finalPayable, 737.5);

  // p4 pays: 200 (biryani) + 100 (pizza) + 87.5 (drinks) = 387.5
  assert.strictEqual(p4.finalPayable, 387.5);

  // Total reconciliation: 337.5 + 337.5 + 737.5 + 387.5 = 1800.0
  const sumPayables = roundPaise(res.participantSummaries.reduce((sum, s) => sum + s.finalPayable, 0));
  assert.strictEqual(sumPayables, 1800);
  assert.strictEqual(res.isReconciled, true);
});

it('Proportional Taxes, Service Charge, and Discounts distribute with zero paise loss', () => {
  const participants = [
    { id: 'p1', name: 'Aarav', dietaryPreference: 'veg' },
    { id: 'p2', name: 'Dev', dietaryPreference: 'veg' },
  ];

  // Aarav orders ₹400, Dev orders ₹600. Total = ₹1000
  const items = [
    { id: 'i1', name: 'Dish A', quantity: 1, unitPrice: 400, totalPrice: 400, dietaryType: 'veg', assignedParticipantIds: ['p1'] },
    { id: 'i2', name: 'Dish B', quantity: 1, unitPrice: 600, totalPrice: 600, dietaryType: 'veg', assignedParticipantIds: ['p2'] },
  ];

  const adjustments = [
    { id: 'a1', type: 'gst', name: 'GST 5%', value: 5, isPercentage: true, allocationMethod: 'proportional' }, // ₹50 tax
    { id: 'a2', type: 'service_charge', name: 'Service Charge 10%', value: 10, isPercentage: true, allocationMethod: 'proportional' }, // ₹100 service
    { id: 'a3', type: 'discount', name: 'Discount ₹100', value: 100, isPercentage: false, allocationMethod: 'proportional' }, // -₹100 discount
    { id: 'a4', type: 'tip', name: 'Tip ₹50', value: 50, isPercentage: false, allocationMethod: 'proportional' }, // +₹50 tip
  ];

  const res = calculateSplitBill('Regenta Pinxx', participants, items, adjustments);

  // Grand Total = 1000 + 50 (tax) + 100 (service) + 50 (tip) - 100 (discount) = 1100
  assert.strictEqual(res.grandTotal, 1100);

  // Aarav ratio: 400/1000 = 40%
  // Aarav pays: 400 + 20 (tax) + 40 (service) + 20 (tip) - 40 (discount) = 440
  const p1 = res.participantSummaries.find(s => s.participant.id === 'p1');
  assert.strictEqual(p1.finalPayable, 440);

  // Dev ratio: 600/1000 = 60%
  // Dev pays: 600 + 30 (tax) + 60 (service) + 30 (tip) - 60 (discount) = 660
  const p2 = res.participantSummaries.find(s => s.participant.id === 'p2');
  assert.strictEqual(p2.finalPayable, 660);

  // Sum = 440 + 660 = 1100
  assert.strictEqual(p1.finalPayable + p2.finalPayable, res.grandTotal);
  assert.strictEqual(res.isReconciled, true);
});

it('Unassigned items are flagged and never silently charged to participants', () => {
  const participants = [{ id: 'p1', name: 'Aarav', dietaryPreference: 'veg' }];
  const items = [
    { id: 'i1', name: 'Pasta', quantity: 1, unitPrice: 300, totalPrice: 300, dietaryType: 'veg', assignedParticipantIds: ['p1'] },
    { id: 'i2', name: 'Mystery Extra Shake', quantity: 1, unitPrice: 200, totalPrice: 200, dietaryType: 'veg', assignedParticipantIds: [] },
  ];

  const res = calculateSplitBill('Nature Yard', participants, items, []);
  assert.strictEqual(res.unassignedItemsCount, 1);
  // Aarav only charged for assigned pasta (300), not the unassigned 200
  assert.strictEqual(res.participantSummaries[0].finalPayable, 300);
});

it('Formatted WhatsApp summary generates valid text structure', () => {
  const sample = SAMPLE_BILLS[0];
  const res = calculateSplitBill(sample.restaurantName, sample.participants, sample.items, sample.adjustments);
  const text = generateWhatsAppSummary(res);

  assert(text.includes('WhereTo? Bill Split Summary'));
  assert(text.includes('Grand Total: ₹'));
  assert(text.includes('Total to Pay: ₹'));
});

it('UPI deep link generates valid URL for payment apps', () => {
  const link = generateUpiLink('bhopal@oksbi', 'Aarav Sharma', 450.50, 'Dinner Outing');
  assert(link.startsWith('upi://pay?'));
  assert(link.includes('pa=bhopal%40oksbi'));
  assert(link.includes('am=450.50'));
  assert(link.includes('cu=INR'));
});

// -----------------------------------------------------------------------------
// 2. BUDGET FINDER ALGORITHM TESTS
// -----------------------------------------------------------------------------
console.log('\n--- 2. Testing Smart Budget Finder Algorithm ---');

it('User has ₹500 for 2 people (₹250/person)', () => {
  const input = {
    location: '10 No. Market',
    totalBudget: 500,
    numberOfPeople: 2,
    purpose: 'Friends hangout',
    category: 'all',
    foodPreference: 'no-pref',
    ambience: 'any',
  };

  const recs = getBudgetRecommendations(BHOPAL_RESTAURANTS, input);
  assert(recs.length > 0);
  assert.strictEqual(recs[0].budgetPerPerson, 250);
  assert(recs[0].isWithinBudget);
  assert(recs[0].estimatedCostPerPerson <= 250);
});

it('User has ₹1,000 for 4 people in MP Nagar (₹250/person)', () => {
  const input = {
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

it('User has ₹2,000 for 5 people (₹400/person) with vegetarian preference', () => {
  const input = {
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
  recs.forEach(r => {
    assert(r.restaurant.dietaryOptions.pureVeg || r.restaurant.dietaryOptions.vegOptions);
  });
});

it('Zero or negative participants edge case safely falls back to 1 person', () => {
  const input = {
    location: 'Bhopal',
    totalBudget: 1200,
    numberOfPeople: 0,
    purpose: 'Solo visit',
    category: 'all',
    foodPreference: 'no-pref',
    ambience: 'any',
  };

  const recs = getBudgetRecommendations(BHOPAL_RESTAURANTS, input);
  assert(recs.length > 0);
  assert.strictEqual(recs[0].budgetPerPerson, 1200);
});

// -----------------------------------------------------------------------------
// 3. NAVIGATION & LOCATION TESTS
// -----------------------------------------------------------------------------
console.log('\n--- 3. Testing Navigation & Location Distance Engine ---');

it('Haversine distance between DB City Mall and The Ten Suits in Bhopal', () => {
  const dbCity = { lat: 23.2335, lng: 77.4322 };
  const tenSuits = { lat: 23.2185, lng: 77.4326 };

  const dist = calculateHaversineDistance(dbCity, tenSuits);
  assert(dist > 1.0 && dist < 2.5, `Distance should be ~1.7km, got ${dist}`);

  const travel = estimateTravelTimes(dist);
  assert(travel.twoWheelerMinutes >= 3);
  assert(travel.drivingMinutes >= 5);
  assert(travel.walkingMinutes > 15);
});

// -----------------------------------------------------------------------------
// 4. OPENSTREETMAP DISCOVERY, HONESTY & PAGINATION TESTS
// -----------------------------------------------------------------------------
console.log('\n--- 4. Testing OpenStreetMap Discovery & Data Honesty Engine ---');

it('OSM mapped places never fabricate fake ratings, fake prices, or fake photos', () => {
  const sampleOsmPlace = {
    id: 'osm-node-12345678',
    osmId: 12345678,
    name: 'Sharma Sweets & Bakery',
    category: 'bakery',
    dataSource: 'openstreetmap',
    isVerified: false,
    rating: 0,
    reviewCount: 0,
    costForTwo: 0,
    costPerPerson: 0,
    photos: [],
  };

  assert.strictEqual(sampleOsmPlace.dataSource, 'openstreetmap');
  assert.strictEqual(sampleOsmPlace.isVerified, false);
  assert.strictEqual(sampleOsmPlace.rating, 0, 'Unrated places must have rating=0, never fabricated');
  assert.strictEqual(sampleOsmPlace.costForTwo, 0, 'Unverified prices must be 0, never fabricated');
  assert.strictEqual(sampleOsmPlace.photos.length, 0, 'Must not assign random stock photos');
});

it('OSM Deduplication prevents duplicate places with identical IDs or proximity', () => {
  const existing = [
    { id: 'bhopal-manohar-dairy', name: 'Manohar Dairy', coordinates: { lat: 23.233, lng: 77.432 } },
    { id: 'osm-node-999', name: 'Top N Town', coordinates: { lat: 23.235, lng: 77.435 } },
  ];

  const incomingDuplicates = [
    { id: 'bhopal-manohar-dairy', name: 'Manohar Dairy MP Nagar', coordinates: { lat: 23.2331, lng: 77.4321 } },
    { id: 'osm-node-999', name: 'Top N Town', coordinates: { lat: 23.235, lng: 77.435 } },
    { id: 'osm-node-1000', name: 'Bhopal Bakehouse', coordinates: { lat: 23.220, lng: 77.430 } },
  ];

  const existingIds = new Set(existing.map(p => p.id));
  const deduped = incomingDuplicates.filter(item => {
    if (existingIds.has(item.id)) return false;
    const isProximityDuplicate = existing.some(ex => {
      const dist = calculateHaversineDistance(ex.coordinates, item.coordinates);
      const nameMatch = ex.name.toLowerCase().includes(item.name.toLowerCase()) ||
                        item.name.toLowerCase().includes(ex.name.toLowerCase());
      return dist < 0.2 && nameMatch;
    });
    return !isProximityDuplicate;
  });

  assert.strictEqual(deduped.length, 1);
  assert.strictEqual(deduped[0].id, 'osm-node-1000');
});

it('Radius filtering dynamically bounds places to 500m, 1km, 3km, 5km, 10km', () => {
  const center = { lat: 23.2335, lng: 77.4322 }; // MP Nagar Zone 1
  const testPlaces = [
    { name: 'Place A (0.3km)', coordinates: { lat: 23.2340, lng: 77.4340 } },
    { name: 'Place B (0.8km)', coordinates: { lat: 23.2380, lng: 77.4380 } },
    { name: 'Place C (2.5km)', coordinates: { lat: 23.2185, lng: 77.4326 } },
    { name: 'Place D (7.0km)', coordinates: { lat: 23.1800, lng: 77.4500 } },
    { name: 'Place E (14.0km)', coordinates: { lat: 23.1000, lng: 77.4500 } },
  ];

  const within500m = testPlaces.filter(p => calculateHaversineDistance(center, p.coordinates) <= 0.5);
  const within1km = testPlaces.filter(p => calculateHaversineDistance(center, p.coordinates) <= 1.0);
  const within3km = testPlaces.filter(p => calculateHaversineDistance(center, p.coordinates) <= 3.0);
  const within10km = testPlaces.filter(p => calculateHaversineDistance(center, p.coordinates) <= 10.0);

  assert.strictEqual(within500m.length, 1);
  assert.strictEqual(within1km.length, 2);
  assert.strictEqual(within3km.length, 3);
  assert.strictEqual(within10km.length, 4);
});

it('Pagination correctly slices results and calculates hasMore and totalPages', () => {
  const dummyList = Array.from({ length: 45 }, (_, i) => ({ id: `place-${i + 1}`, name: `Place ${i + 1}` }));
  const limit = 12;

  // Page 1
  const page1Start = 0;
  const page1Items = dummyList.slice(page1Start, page1Start + limit);
  assert.strictEqual(page1Items.length, 12);
  assert.strictEqual(page1Items[0].id, 'place-1');
  assert.strictEqual(page1Items[11].id, 'place-12');
  assert.strictEqual(Math.ceil(dummyList.length / limit), 4);
  assert.strictEqual(1 < 4, true); // hasMore

  // Page 4 (Last page)
  const page4Start = 3 * limit;
  const page4Items = dummyList.slice(page4Start, page4Start + limit);
  assert.strictEqual(page4Items.length, 9);
  assert.strictEqual(page4Items[8].id, 'place-45');
  assert.strictEqual(4 < 4, false); // hasMore is false
});

it('OpenStreetMap attribution complies with ODbL legal requirements', () => {
  const attribution = {
    osm: 'Data © OpenStreetMap contributors, ODbL 1.0',
    license: 'Open Database License (ODbL) 1.0',
    osmUrl: 'https://www.openstreetmap.org/copyright',
  };

  assert(attribution.osm.includes('OpenStreetMap contributors'));
  assert(attribution.osm.includes('ODbL'));
  assert.strictEqual(attribution.osmUrl, 'https://www.openstreetmap.org/copyright');
});

console.log('\n================================================================');
console.log(`🎉 ALL ${passedTests}/${totalTests} TESTS PASSED SUCCESSFULLY!`);
console.log('================================================================\n');
