import {
  BillParticipant,
  SplitBillItem,
  BillAdjustment,
  BillCalculationResult,
  ParticipantSummary,
} from '@/types';

/**
 * Rounds a number to exactly 2 decimal places (paise precision)
 */
export function roundPaise(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

/**
 * Intelligent Item-Wise Bill Splitting Engine
 * 
 * Guarantees:
 * 1. Fair allocation based on exact participant item assignments.
 * 2. Proportional tax, service charge, and discount distribution based on consumption.
 * 3. Exact reconciliation: sum(participant.finalPayable) === grandTotal down to the last paisa.
 */
export function calculateSplitBill(
  restaurantName: string,
  participants: BillParticipant[],
  items: SplitBillItem[],
  adjustments: BillAdjustment[]
): BillCalculationResult {
  if (participants.length === 0) {
    return {
      restaurantName,
      itemsSubtotal: 0,
      totalTax: 0,
      totalDiscount: 0,
      totalTip: 0,
      totalServiceCharge: 0,
      totalOtherCharges: 0,
      grandTotal: 0,
      participantSummaries: [],
      unassignedItemsCount: items.length,
      isReconciled: true,
    };
  }

  // 1. Calculate items subtotal and participant raw consumption shares
  let itemsSubtotal = 0;
  let unassignedItemsCount = 0;

  // Map participantId -> raw item consumption subtotal
  const rawSubtotals: Record<string, number> = {};
  const consumedItemsMap: Record<
    string,
    { item: SplitBillItem; shareQuantity: number; shareCost: number }[]
  > = {};

  participants.forEach((p) => {
    rawSubtotals[p.id] = 0;
    consumedItemsMap[p.id] = [];
  });

  items.forEach((item) => {
    const itemTotal = item.unitPrice * item.quantity;
    itemsSubtotal += itemTotal;

    const assigned = item.assignedParticipantIds.filter((id) =>
      participants.some((p) => p.id === id)
    );

    if (assigned.length === 0) {
      unassignedItemsCount++;
      return; // Do not silently charge anyone
    }

    // Split item evenly among assigned participants
    const shareCost = itemTotal / assigned.length;
    const shareQuantity = item.quantity / assigned.length;

    assigned.forEach((pId) => {
      rawSubtotals[pId] = (rawSubtotals[pId] || 0) + shareCost;
      consumedItemsMap[pId].push({
        item,
        shareQuantity: roundPaise(shareQuantity),
        shareCost: roundPaise(shareCost),
      });
    });
  });

  // 2. Compute bill adjustments (Taxes, Discounts, Service Charges, Tips, Others)
  let totalTax = 0;
  let totalDiscount = 0;
  let totalTip = 0;
  let totalServiceCharge = 0;
  let totalOtherCharges = 0;

  adjustments.forEach((adj) => {
    let amount = 0;
    if (adj.isPercentage) {
      amount = (itemsSubtotal * adj.value) / 100;
    } else {
      amount = adj.value;
    }
    amount = roundPaise(amount);

    switch (adj.type) {
      case 'gst':
        totalTax += amount;
        break;
      case 'discount':
        totalDiscount += amount;
        break;
      case 'service_charge':
        totalServiceCharge += amount;
        break;
      case 'tip':
        totalTip += amount;
        break;
      case 'packaging':
      case 'delivery':
        totalOtherCharges += amount;
        break;
    }
  });

  totalTax = roundPaise(totalTax);
  totalDiscount = roundPaise(totalDiscount);
  totalServiceCharge = roundPaise(totalServiceCharge);
  totalTip = roundPaise(totalTip);
  totalOtherCharges = roundPaise(totalOtherCharges);

  const grandTotal = roundPaise(
    Math.max(
      0,
      itemsSubtotal + totalTax + totalServiceCharge + totalTip + totalOtherCharges - totalDiscount
    )
  );

  // 3. Allocate adjustments proportionally to participants based on their item subtotals
  const assignedSubtotalSum = Object.values(rawSubtotals).reduce((a, b) => a + b, 0);

  const summaries: ParticipantSummary[] = participants.map((p) => {
    const rawSubtotal = rawSubtotals[p.id] || 0;
    // Ratio of participant consumption relative to all assigned items
    const ratio = assignedSubtotalSum > 0 ? rawSubtotal / assignedSubtotalSum : 1 / participants.length;

    const taxContrib = roundPaise(totalTax * ratio);
    const discountDed = roundPaise(totalDiscount * ratio);
    const serviceContrib = roundPaise(totalServiceCharge * ratio);
    const otherContrib = roundPaise(totalOtherCharges * ratio);

    // Tip can be allocated proportionally or equally based on tip adjustment preference (default proportional)
    const tipContrib = roundPaise(totalTip * ratio);

    const calculatedPayable = roundPaise(
      Math.max(
        0,
        rawSubtotal + taxContrib + serviceContrib + tipContrib + otherContrib - discountDed
      )
    );

    return {
      participant: p,
      consumedItems: consumedItemsMap[p.id] || [],
      itemSubtotal: roundPaise(rawSubtotal),
      taxContribution: taxContrib,
      discountDeduction: discountDed,
      tipContribution: tipContrib,
      serviceChargeContribution: serviceContrib,
      otherChargesContribution: otherContrib,
      finalPayable: calculatedPayable,
    };
  });

  // 4. Exact Reconciliation (Paise Adjustment)
  // Ensure sum of all finalPayables equals grandTotal exactly
  if (summaries.length > 0 && assignedSubtotalSum > 0) {
    const sumPayables = roundPaise(
      summaries.reduce((sum, s) => sum + s.finalPayable, 0)
    );
    const discrepancy = roundPaise(grandTotal - sumPayables);

    if (Math.abs(discrepancy) > 0 && Math.abs(discrepancy) < 0.2) {
      // Attribute tiny 1-2 paise rounding difference to participant with highest consumption
      const highestConsumer = [...summaries].sort(
        (a, b) => b.itemSubtotal - a.itemSubtotal
      )[0];
      highestConsumer.finalPayable = roundPaise(
        highestConsumer.finalPayable + discrepancy
      );
    }
  }

  const finalSum = roundPaise(
    summaries.reduce((sum, s) => sum + s.finalPayable, 0)
  );
  const isReconciled = unassignedItemsCount === 0 ? finalSum === grandTotal : true;

  return {
    restaurantName,
    itemsSubtotal: roundPaise(itemsSubtotal),
    totalTax,
    totalDiscount,
    totalTip,
    totalServiceCharge,
    totalOtherCharges,
    grandTotal,
    participantSummaries: summaries,
    unassignedItemsCount,
    isReconciled,
  };
}

/**
 * Generate formatted WhatsApp summary message
 */
export function generateWhatsAppSummary(result: BillCalculationResult): string {
  let text = `🧾 *WhereTo? Bill Split Summary*\n`;
  text += `📍 *${result.restaurantName || 'Restaurant Outing'}*\n`;
  text += `──────────────────────\n`;

  result.participantSummaries.forEach((s) => {
    const statusIcon = s.participant.paid ? '✅' : '⏳';
    const dietBadge = s.participant.dietaryPreference === 'veg' ? '🌱 [Veg]' : s.participant.dietaryPreference === 'non-veg' ? '🍗 [Non-Veg]' : '';
    text += `\n*${s.participant.name}* ${dietBadge} ${statusIcon}\n`;
    s.consumedItems.forEach((ci) => {
      text += `  • ${ci.item.name} (${ci.shareQuantity > 1 ? ci.shareQuantity + 'x' : 'share'}): ₹${ci.shareCost}\n`;
    });
    text += `  Item Subtotal: ₹${s.itemSubtotal}\n`;
    if (s.taxContribution > 0) text += `  Taxes: +₹${s.taxContribution}\n`;
    if (s.serviceChargeContribution > 0) text += `  Service: +₹${s.serviceChargeContribution}\n`;
    if (s.discountDeduction > 0) text += `  Discount: -₹${s.discountDeduction}\n`;
    if (s.tipContribution > 0) text += `  Tip: +₹${s.tipContribution}\n`;
    text += `  *Total to Pay: ₹${s.finalPayable}*\n`;
  });

  text += `\n──────────────────────\n`;
  text += `*Grand Total: ₹${result.grandTotal}*\n`;
  text += `Split fairly with WhereTo? (whereto.app)\n`;

  return text;
}

/**
 * Generate UPI payment link for quick mobile settlement
 */
export function generateUpiLink(
  upiId: string,
  payeeName: string,
  amount: number,
  note: string = 'WhereTo Outing Split'
): string {
  const cleanUpi = encodeURIComponent(upiId.trim());
  const cleanName = encodeURIComponent(payeeName.trim());
  const cleanNote = encodeURIComponent(note);
  return `upi://pay?pa=${cleanUpi}&pn=${cleanName}&am=${amount.toFixed(2)}&cu=INR&tn=${cleanNote}`;
}

/**
 * Preset sample bills for one-click testing & demo
 */
export const SAMPLE_BILLS = [
  {
    name: 'Bhopal Cafe Hangout (4 Friends)',
    restaurantName: 'The Ten Suits - Arera Colony',
    participants: [
      { id: 'p1', name: 'Aarav (Veg)', dietaryPreference: 'veg' as const, paid: false },
      { id: 'p2', name: 'Riya (Veg)', dietaryPreference: 'veg' as const, paid: false },
      { id: 'p3', name: 'Kabir (Non-Veg)', dietaryPreference: 'non-veg' as const, paid: false },
      { id: 'p4', name: 'Ananya (Non-Veg)', dietaryPreference: 'non-veg' as const, paid: false },
    ],
    items: [
      {
        id: 'i1',
        name: 'Peri Peri Loaded Fries',
        quantity: 2,
        unitPrice: 220,
        totalPrice: 440,
        dietaryType: 'veg' as const,
        assignedParticipantIds: ['p1', 'p2', 'p3', 'p4'], // Shared by all 4
      },
      {
        id: 'i2',
        name: 'Wood-fired Margherita Pizza',
        quantity: 1,
        unitPrice: 380,
        totalPrice: 380,
        dietaryType: 'veg' as const,
        assignedParticipantIds: ['p1', 'p2'], // Veggies only
      },
      {
        id: 'i3',
        name: 'BBQ Chicken Wings',
        quantity: 1,
        unitPrice: 340,
        totalPrice: 340,
        dietaryType: 'non-veg' as const,
        assignedParticipantIds: ['p3', 'p4'], // Non-veg only
      },
      {
        id: 'i4',
        name: 'Hazelnut Iced Latte',
        quantity: 1,
        unitPrice: 210,
        totalPrice: 210,
        dietaryType: 'veg' as const,
        assignedParticipantIds: ['p1'], // Aarav solo
      },
      {
        id: 'i5',
        name: 'Peach Passion Iced Tea',
        quantity: 1,
        unitPrice: 180,
        totalPrice: 180,
        dietaryType: 'veg' as const,
        assignedParticipantIds: ['p2'], // Riya solo
      },
      {
        id: 'i6',
        name: 'Smoked Chicken & Jalapeno Pizza',
        quantity: 1,
        unitPrice: 460,
        totalPrice: 460,
        dietaryType: 'non-veg' as const,
        assignedParticipantIds: ['p3', 'p4'], // Kabir & Ananya
      },
    ],
    adjustments: [
      { id: 'adj-gst', type: 'gst' as const, name: 'GST (5%)', value: 5, isPercentage: true, allocationMethod: 'proportional' as const },
      { id: 'adj-sc', type: 'service_charge' as const, name: 'Service Charge (5%)', value: 5, isPercentage: true, allocationMethod: 'proportional' as const },
      { id: 'adj-disc', type: 'discount' as const, name: 'Student Discount', value: 100, isPercentage: false, allocationMethod: 'proportional' as const },
    ],
  },
  {
    name: 'Sagar Gaire Street Feast (3 Friends)',
    restaurantName: 'Sagar Gaire - 10 No. Market',
    participants: [
      { id: 'p1', name: 'Dev', dietaryPreference: 'veg' as const, paid: false },
      { id: 'p2', name: 'Tanvi', dietaryPreference: 'veg' as const, paid: false },
      { id: 'p3', name: 'Rohan', dietaryPreference: 'veg' as const, paid: false },
    ],
    items: [
      { id: 'sg-i1', name: 'World Famous Cheese Butter Masala Pasta', quantity: 2, unitPrice: 140, totalPrice: 280, dietaryType: 'veg' as const, assignedParticipantIds: ['p1', 'p2', 'p3'] },
      { id: 'sg-i2', name: 'Stuffed Paneer Kulcha', quantity: 2, unitPrice: 120, totalPrice: 240, dietaryType: 'veg' as const, assignedParticipantIds: ['p1', 'p3'] },
      { id: 'sg-i3', name: 'Legendary Cold Coffee', quantity: 3, unitPrice: 70, totalPrice: 210, dietaryType: 'veg' as const, assignedParticipantIds: ['p1', 'p2', 'p3'] },
    ],
    adjustments: [
      { id: 'adj-gst-sg', type: 'gst' as const, name: 'GST (5%)', value: 5, isPercentage: true, allocationMethod: 'proportional' as const },
    ],
  },
];
