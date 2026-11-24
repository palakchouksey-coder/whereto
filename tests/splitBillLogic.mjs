export function roundPaise(val) {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

export function calculateSplitBill(restaurantName, participants, items, adjustments) {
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

  let itemsSubtotal = 0;
  let unassignedItemsCount = 0;
  const rawSubtotals = {};
  const consumedItemsMap = {};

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
      return;
    }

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

  let totalTax = 0;
  let totalDiscount = 0;
  let totalTip = 0;
  let totalServiceCharge = 0;
  let totalOtherCharges = 0;

  adjustments.forEach((adj) => {
    let amount = adj.isPercentage ? (itemsSubtotal * adj.value) / 100 : adj.value;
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
    Math.max(0, itemsSubtotal + totalTax + totalServiceCharge + totalTip + totalOtherCharges - totalDiscount)
  );

  const assignedSubtotalSum = Object.values(rawSubtotals).reduce((a, b) => a + b, 0);

  const summaries = participants.map((p) => {
    const rawSubtotal = rawSubtotals[p.id] || 0;
    const ratio = assignedSubtotalSum > 0 ? rawSubtotal / assignedSubtotalSum : 1 / participants.length;

    const taxContrib = roundPaise(totalTax * ratio);
    const discountDed = roundPaise(totalDiscount * ratio);
    const serviceContrib = roundPaise(totalServiceCharge * ratio);
    const otherContrib = roundPaise(totalOtherCharges * ratio);
    const tipContrib = roundPaise(totalTip * ratio);

    const calculatedPayable = roundPaise(
      Math.max(0, rawSubtotal + taxContrib + serviceContrib + tipContrib + otherContrib - discountDed)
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

  if (summaries.length > 0 && assignedSubtotalSum > 0) {
    const sumPayables = roundPaise(summaries.reduce((sum, s) => sum + s.finalPayable, 0));
    const discrepancy = roundPaise(grandTotal - sumPayables);

    if (Math.abs(discrepancy) > 0 && Math.abs(discrepancy) < 0.2) {
      const highestConsumer = [...summaries].sort((a, b) => b.itemSubtotal - a.itemSubtotal)[0];
      highestConsumer.finalPayable = roundPaise(highestConsumer.finalPayable + discrepancy);
    }
  }

  const finalSum = roundPaise(summaries.reduce((sum, s) => sum + s.finalPayable, 0));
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

export function generateWhatsAppSummary(result) {
  let text = `🧾 *WhereTo? Bill Split Summary*\n📍 *${result.restaurantName || 'Restaurant Outing'}*\n──────────────────────\n`;
  result.participantSummaries.forEach((s) => {
    text += `\n*${s.participant.name}* (Subtotal: ₹${s.itemSubtotal})\n`;
    text += `  *Total to Pay: ₹${s.finalPayable}*\n`;
  });
  text += `\n──────────────────────\n*Grand Total: ₹${result.grandTotal}*\n`;
  return text;
}

export function generateUpiLink(upiId, payeeName, amount, note = 'WhereTo Split') {
  return `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payeeName)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`;
}

export const SAMPLE_BILLS = [
  {
    restaurantName: 'The Ten Suits',
    participants: [{ id: 'p1', name: 'Aarav' }, { id: 'p2', name: 'Riya' }],
    items: [{ id: 'i1', name: 'Coffee', quantity: 2, unitPrice: 200, totalPrice: 400, assignedParticipantIds: ['p1', 'p2'] }],
    adjustments: [{ id: 'a1', type: 'gst', name: 'GST', value: 5, isPercentage: true }],
  },
];
