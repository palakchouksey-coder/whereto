'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Receipt,
  Users,
  Plus,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Share2,
  Copy,
  RotateCcw,
  Sparkles,
  QrCode,
  DollarSign,
  Download,
  Info,
  Check,
} from 'lucide-react';
import {
  BillParticipant,
  SplitBillItem,
  BillAdjustment,
  DietaryPreference,
} from '@/types';
import {
  calculateSplitBill,
  generateWhatsAppSummary,
  generateUpiLink,
  SAMPLE_BILLS,
  roundPaise,
} from '@/lib/splitBill';
import { BHOPAL_RESTAURANTS } from '@/data/bhopalPlaces';

function SplitBillContent() {
  const searchParams = useSearchParams();
  const prefilledRestaurant = searchParams.get('restaurant') || '';

  // Bill metadata
  const [restaurantName, setRestaurantName] = useState(
    prefilledRestaurant || 'The Ten Suits - Arera Colony'
  );
  const [splitMode, setSplitMode] = useState<'item_wise' | 'equal'>('item_wise');

  // Participants State
  const [participants, setParticipants] = useState<BillParticipant[]>([
    { id: 'p1', name: 'Aarav', dietaryPreference: 'veg', paid: false },
    { id: 'p2', name: 'Riya', dietaryPreference: 'veg', paid: false },
    { id: 'p3', name: 'Kabir', dietaryPreference: 'non-veg', paid: false },
    { id: 'p4', name: 'Ananya', dietaryPreference: 'non-veg', paid: false },
  ]);

  // Food Items State
  const [items, setItems] = useState<SplitBillItem[]>([
    {
      id: 'item-1',
      name: 'Crispy Basil Stuffed Paneer',
      quantity: 1,
      unitPrice: 290,
      totalPrice: 290,
      dietaryType: 'veg',
      assignedParticipantIds: ['p1', 'p2'], // Vegetarian friends
    },
    {
      id: 'item-2',
      name: 'BBQ Chicken Wings',
      quantity: 1,
      unitPrice: 340,
      totalPrice: 340,
      dietaryType: 'non-veg',
      assignedParticipantIds: ['p3', 'p4'], // Non-veg friends
    },
    {
      id: 'item-3',
      name: 'Peri Peri Loaded Fries',
      quantity: 2,
      unitPrice: 220,
      totalPrice: 440,
      dietaryType: 'veg',
      assignedParticipantIds: ['p1', 'p2', 'p3', 'p4'], // Shared by all 4
    },
    {
      id: 'item-4',
      name: 'Wood-fired Margherita Pizza',
      quantity: 1,
      unitPrice: 380,
      totalPrice: 380,
      dietaryType: 'veg',
      assignedParticipantIds: ['p1', 'p2'],
    },
    {
      id: 'item-5',
      name: 'Smoked Chicken & Jalapeno Pizza',
      quantity: 1,
      unitPrice: 460,
      totalPrice: 460,
      dietaryType: 'non-veg',
      assignedParticipantIds: ['p3', 'p4'],
    },
    {
      id: 'item-6',
      name: 'Hazelnut Iced Latte',
      quantity: 1,
      unitPrice: 210,
      totalPrice: 210,
      dietaryType: 'veg',
      assignedParticipantIds: ['p1'],
    },
    {
      id: 'item-7',
      name: 'Peach Passion Iced Tea',
      quantity: 1,
      unitPrice: 180,
      totalPrice: 180,
      dietaryType: 'veg',
      assignedParticipantIds: ['p2'],
    },
  ]);

  // Adjustments State (GST, Service Charge, Tip, Discounts)
  const [adjustments, setAdjustments] = useState<BillAdjustment[]>([
    {
      id: 'adj-gst',
      type: 'gst',
      name: 'GST (5%)',
      value: 5,
      isPercentage: true,
      allocationMethod: 'proportional',
    },
    {
      id: 'adj-sc',
      type: 'service_charge',
      name: 'Service Charge (5%)',
      value: 5,
      isPercentage: true,
      allocationMethod: 'proportional',
    },
    {
      id: 'adj-disc',
      type: 'discount',
      name: 'Restaurant Promo',
      value: 150,
      isPercentage: false,
      allocationMethod: 'proportional',
    },
    {
      id: 'adj-tip',
      type: 'tip',
      name: 'Staff Tip',
      value: 100,
      isPercentage: false,
      allocationMethod: 'proportional',
    },
  ]);

  // UPI configuration for mobile settling
  const [payeeUpi, setPayeeUpi] = useState('bhopalouting@oksbi');
  const [payeeName, setPayeeName] = useState('Aarav Sharma');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [activeUpiModalParticipant, setActiveUpiModalParticipant] = useState<{
    name: string;
    amount: number;
  } | null>(null);

  // If a restaurant was passed via search query, populate if matching
  useEffect(() => {
    if (prefilledRestaurant) {
      const match = BHOPAL_RESTAURANTS.find(
        (r) => r.name.toLowerCase().includes(prefilledRestaurant.toLowerCase())
      );
      if (match) {
        setRestaurantName(match.name);
        // Pre-fill some real items from its menu
        const sampleItems: SplitBillItem[] = match.menu.slice(0, 4).map((m, idx) => ({
          id: `item-${idx + 1}`,
          name: m.name,
          quantity: 1,
          unitPrice: m.price,
          totalPrice: m.price,
          dietaryType: m.isVeg ? 'veg' : 'non-veg',
          assignedParticipantIds: ['p1', 'p2', 'p3', 'p4'],
        }));
        setItems(sampleItems);
      }
    }
  }, [prefilledRestaurant]);

  // Execute Core Calculation Engine
  const billResult = useMemo(() => {
    if (splitMode === 'equal') {
      // In equal mode, assign every item to all participants
      const equalItems = items.map((it) => ({
        ...it,
        assignedParticipantIds: participants.map((p) => p.id),
      }));
      return calculateSplitBill(restaurantName, participants, equalItems, adjustments);
    }
    return calculateSplitBill(restaurantName, participants, items, adjustments);
  }, [restaurantName, participants, items, adjustments, splitMode]);

  // 1. Participant handlers
  const addParticipant = () => {
    const nextNum = participants.length + 1;
    const newP: BillParticipant = {
      id: `p-${Date.now()}`,
      name: `Person ${nextNum}`,
      dietaryPreference: 'no-pref',
      paid: false,
    };
    setParticipants([...participants, newP]);
  };

  const removeParticipant = (pId: string) => {
    if (participants.length <= 1) return;
    setParticipants(participants.filter((p) => p.id !== pId));
    // Remove from assigned items
    setItems((prev) =>
      prev.map((item) => ({
        ...item,
        assignedParticipantIds: item.assignedParticipantIds.filter((id) => id !== pId),
      }))
    );
  };

  const updateParticipant = (pId: string, updates: Partial<BillParticipant>) => {
    setParticipants(
      participants.map((p) => (p.id === pId ? { ...p, ...updates } : p))
    );
  };

  const togglePaidStatus = (pId: string) => {
    setParticipants(
      participants.map((p) => (p.id === pId ? { ...p, paid: !p.paid } : p))
    );
  };

  // 2. Food Item handlers
  const addItem = () => {
    const newItem: SplitBillItem = {
      id: `item-${Date.now()}`,
      name: 'New Item',
      quantity: 1,
      unitPrice: 150,
      totalPrice: 150,
      dietaryType: 'veg',
      assignedParticipantIds: participants.map((p) => p.id), // Shared by default
    };
    setItems([...items, newItem]);
  };

  const removeItem = (itemId: string) => {
    setItems(items.filter((i) => i.id !== itemId));
  };

  const updateItem = (itemId: string, updates: Partial<SplitBillItem>) => {
    setItems(
      items.map((i) => {
        if (i.id !== itemId) return i;
        const updated = { ...i, ...updates };
        updated.totalPrice = roundPaise(updated.quantity * updated.unitPrice);
        return updated;
      })
    );
  };

  const toggleItemParticipantAssignment = (itemId: string, participantId: string) => {
    setItems(
      items.map((i) => {
        if (i.id !== itemId) return i;
        let assigned = [...i.assignedParticipantIds];
        if (assigned.includes(participantId)) {
          assigned = assigned.filter((id) => id !== participantId);
        } else {
          assigned.push(participantId);
        }
        return { ...i, assignedParticipantIds: assigned };
      })
    );
  };

  const assignToAllVeg = (itemId: string) => {
    const vegIds = participants
      .filter((p) => p.dietaryPreference === 'veg')
      .map((p) => p.id);
    setItems(
      items.map((i) => (i.id === itemId ? { ...i, assignedParticipantIds: vegIds } : i))
    );
  };

  const assignToAllNonVeg = (itemId: string) => {
    const nonVegIds = participants
      .filter((p) => p.dietaryPreference === 'non-veg')
      .map((p) => p.id);
    setItems(
      items.map((i) => (i.id === itemId ? { ...i, assignedParticipantIds: nonVegIds } : i))
    );
  };

  const assignToAll = (itemId: string) => {
    setItems(
      items.map((i) =>
        i.id === itemId
          ? { ...i, assignedParticipantIds: participants.map((p) => p.id) }
          : i
      )
    );
  };

  // 3. Adjustment handlers
  const updateAdjustment = (adjId: string, updates: Partial<BillAdjustment>) => {
    setAdjustments(
      adjustments.map((a) => (a.id === adjId ? { ...a, ...updates } : a))
    );
  };

  // 4. Reset bill
  const handleResetBill = () => {
    if (confirm('Are you sure you want to reset this bill? All items will be cleared.')) {
      setItems([]);
      setAdjustments([
        { id: 'adj-gst', type: 'gst', name: 'GST (5%)', value: 5, isPercentage: true, allocationMethod: 'proportional' },
      ]);
    }
  };

  // Load sample bill
  const loadSample = (index: number) => {
    const sample = SAMPLE_BILLS[index];
    setRestaurantName(sample.restaurantName);
    setParticipants(sample.participants);
    setItems(sample.items);
    setAdjustments(sample.adjustments);
  };

  // Copy WhatsApp summary
  const copyWhatsApp = () => {
    const text = generateWhatsAppSummary(billResult);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E8E2D5]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EE7A65]">
            <Receipt className="w-4 h-4" />
            <span>Fair Item-Wise Bill Splitting</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif font-black text-[#2D4739] mt-1">
            Split The Bill
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 max-w-xl">
            Never divide equally when orders are unequal. Vegetarians never pay for chicken biryani. Every paisa is accounted for with exact reconciliation.
          </p>
        </div>

        {/* Preset Sample Loaders & Reset */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => loadSample(0)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#E8E3F5] text-[#584873] hover:bg-[#DDD6ED] transition"
          >
            Load 4-Friend Demo
          </button>
          <button
            onClick={() => loadSample(1)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FEF7D2] text-[#8F720E] hover:bg-[#FBEA8D] transition"
          >
            Load Sagar Gaire Demo
          </button>
          <button
            onClick={handleResetBill}
            className="p-2 rounded-xl border border-gray-200 text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition"
            title="Reset Bill"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* SPLIT MODE TOGGLE */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-bold text-gray-600">Split Mode:</span>
        <div className="flex items-center p-1 bg-[#EAE5D9] rounded-2xl border border-[#D5CCBA]">
          <button
            onClick={() => setSplitMode('item_wise')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              splitMode === 'item_wise'
                ? 'bg-[#2D4739] text-white shadow'
                : 'text-gray-600 hover:text-[#2D4739]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#EE7A65]" />
            <span>Intelligent Item-Wise (Recommended)</span>
          </button>
          <button
            onClick={() => setSplitMode('equal')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              splitMode === 'equal'
                ? 'bg-[#2D4739] text-white shadow'
                : 'text-gray-600 hover:text-[#2D4739]'
            }`}
          >
            Equal Split Mode
          </button>
        </div>
      </div>

      {/* STEP 1: RESTAURANT & PARTICIPANTS SETUP */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E8E2D5] shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#7E9F88]">
              Step 1
            </span>
            <h2 className="text-xl font-serif font-bold text-[#2D4739]">
              Restaurant & Participants
            </h2>
          </div>

          {/* Restaurant Name Input */}
          <div className="w-full sm:w-72">
            <input
              type="text"
              value={restaurantName}
              onChange={(e) => setRestaurantName(e.target.value)}
              placeholder="Restaurant name..."
              className="w-full px-4 py-2 rounded-xl border border-gray-300 text-sm font-semibold text-[#2D4739] focus:outline-none focus:ring-2 focus:ring-[#7E9F88]"
            />
          </div>
        </div>

        {/* Participants Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {participants.map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-2xl bg-[#FAF6EE] border border-[#E5DEC9] flex flex-col justify-between gap-3 relative group"
            >
              <div className="flex items-center justify-between">
                <input
                  type="text"
                  value={p.name}
                  onChange={(e) => updateParticipant(p.id, { name: e.target.value })}
                  className="font-bold text-sm text-[#2D4739] bg-transparent focus:outline-none border-b border-transparent focus:border-[#7E9F88] w-full"
                />
                {participants.length > 1 && (
                  <button
                    onClick={() => removeParticipant(p.id)}
                    className="text-gray-400 hover:text-rose-500 opacity-60 group-hover:opacity-100 p-1"
                    title="Remove participant"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Dietary preference dropdown */}
              <div className="flex items-center gap-2">
                <select
                  value={p.dietaryPreference}
                  onChange={(e) =>
                    updateParticipant(p.id, {
                      dietaryPreference: e.target.value as DietaryPreference,
                    })
                  }
                  className="w-full text-xs font-medium py-1.5 px-2 rounded-lg bg-white border border-[#D5CCBA] text-gray-700 focus:outline-none"
                >
                  <option value="veg">🌱 Pure Veg</option>
                  <option value="non-veg">🍗 Non-Veg</option>
                  <option value="vegan">🥑 Vegan</option>
                  <option value="jain">🌿 Jain</option>
                  <option value="no-pref">🍽️ No Preference</option>
                </select>
              </div>
            </div>
          ))}

          {/* Add Participant Button */}
          <button
            onClick={addParticipant}
            className="p-4 rounded-2xl border-2 border-dashed border-[#D5CCBA] hover:border-[#2D4739] hover:bg-[#FAF6EE] text-[#587561] font-bold text-xs flex flex-col items-center justify-center gap-1 transition"
          >
            <Plus className="w-5 h-5" />
            <span>Add Participant</span>
          </button>
        </div>
      </div>

      {/* STEP 2 & 3: FOOD ITEMS & CONSUMPTION ASSIGNMENT */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E8E2D5] shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#7E9F88]">
              Step 2 & 3
            </span>
            <h2 className="text-xl font-serif font-bold text-[#2D4739]">
              Items & Who Ate What
            </h2>
            <p className="text-xs text-gray-500">
              Assign each dish to the people who shared it. Vegetarians won&apos;t be charged for non-veg items.
            </p>
          </div>

          <button
            onClick={addItem}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#2D4739] hover:bg-[#1E3327] text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Dish / Item</span>
          </button>
        </div>

        {/* Warning if items are unassigned */}
        {billResult.unassignedItemsCount > 0 && (
          <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl text-xs font-medium flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>
              {billResult.unassignedItemsCount} item(s) are currently unassigned to any participant. Please select who consumed them to complete the calculation.
            </span>
          </div>
        )}

        {/* Items Table */}
        <div className="divide-y divide-gray-100 space-y-4">
          {items.map((item) => {
            const isUnassigned = item.assignedParticipantIds.length === 0;

            return (
              <div
                key={item.id}
                className={`pt-4 p-3 rounded-2xl transition ${
                  isUnassigned ? 'bg-amber-50/50 border border-amber-200' : 'bg-[#FAF6EE]/40'
                }`}
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                  {/* Name and veg badge */}
                  <div className="md:col-span-5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateItem(item.id, {
                          dietaryType: item.dietaryType === 'veg' ? 'non-veg' : 'veg',
                        })
                      }
                      title="Click to toggle Veg / Non-Veg"
                      className={`w-5 h-5 rounded border flex items-center justify-center p-0.5 shrink-0 ${
                        item.dietaryType === 'veg' ? 'border-emerald-600' : 'border-rose-600'
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          item.dietaryType === 'veg' ? 'bg-emerald-600' : 'bg-rose-600'
                        }`}
                      />
                    </button>

                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => updateItem(item.id, { name: e.target.value })}
                      placeholder="Item name..."
                      className="font-bold text-sm text-[#2D4739] bg-transparent focus:outline-none border-b border-transparent focus:border-[#7E9F88] w-full"
                    />
                  </div>

                  {/* Quantity & Unit Price */}
                  <div className="md:col-span-3 flex items-center gap-2 text-xs">
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">Qty:</span>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(item.id, {
                            quantity: Math.max(1, Number(e.target.value)),
                          })
                        }
                        className="w-14 px-2 py-1 bg-white border border-gray-300 rounded-lg text-center font-bold text-sm"
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">@ ₹</span>
                      <input
                        type="number"
                        min="0"
                        step="5"
                        value={item.unitPrice}
                        onChange={(e) =>
                          updateItem(item.id, { unitPrice: Number(e.target.value) })
                        }
                        className="w-20 px-2 py-1 bg-white border border-gray-300 rounded-lg text-center font-bold text-sm"
                      />
                    </div>
                  </div>

                  {/* Total Item Price */}
                  <div className="md:col-span-3 text-right">
                    <span className="text-xs text-gray-400 mr-2">Total:</span>
                    <span className="font-serif font-black text-[#2D4739] text-base">
                      ₹{item.totalPrice}
                    </span>
                  </div>

                  {/* Delete Item */}
                  <div className="md:col-span-1 text-right">
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-gray-400 hover:text-rose-600 p-1"
                      title="Delete item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Who Shared This Item Buttons */}
                <div className="mt-3 pt-2.5 border-t border-gray-200/60 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-gray-500 font-semibold mr-1">Consumed by:</span>

                  {participants.map((p) => {
                    const isAssigned = item.assignedParticipantIds.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => toggleItemParticipantAssignment(item.id, p.id)}
                        className={`px-3 py-1 rounded-full font-bold transition flex items-center gap-1.5 ${
                          isAssigned
                            ? 'bg-[#2D4739] text-white shadow-2xs'
                            : 'bg-white text-gray-600 border border-[#D5CCBA] hover:bg-gray-50'
                        }`}
                      >
                        {isAssigned && <Check className="w-3 h-3 text-[#EE7A65]" />}
                        <span>{p.name}</span>
                      </button>
                    );
                  })}

                  {/* Quick Shortcuts */}
                  <div className="flex items-center gap-1 ml-auto text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => assignToAll(item.id)}
                      className="text-gray-500 hover:text-[#2D4739] underline px-1.5"
                    >
                      All
                    </button>
                    {item.dietaryType === 'veg' && (
                      <button
                        type="button"
                        onClick={() => assignToAllVeg(item.id)}
                        className="text-emerald-700 hover:underline px-1.5"
                      >
                        All Veg
                      </button>
                    )}
                    {item.dietaryType === 'non-veg' && (
                      <button
                        type="button"
                        onClick={() => assignToAllNonVeg(item.id)}
                        className="text-rose-700 hover:underline px-1.5"
                      >
                        All Non-Veg
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* STEP 4: TAXES, DISCOUNTS, SERVICE CHARGE, TIPS */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E8E2D5] shadow-sm space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#7E9F88]">
            Step 4
          </span>
          <h2 className="text-xl font-serif font-bold text-[#2D4739]">
            Taxes, Tips & Discounts
          </h2>
          <p className="text-xs text-gray-500">
            Taxes and discounts are allocated proportionally based on each person&apos;s food subtotal.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* GST */}
          <div className="p-4 bg-[#FAF6EE] rounded-2xl border border-[#E5DEC9] space-y-2">
            <span className="text-xs font-bold text-gray-700 block">GST Tax Rate</span>
            <div className="flex items-center gap-2">
              <select
                value={adjustments.find((a) => a.type === 'gst')?.value || 5}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  const gst = adjustments.find((a) => a.type === 'gst');
                  if (gst) updateAdjustment(gst.id, { value: val });
                }}
                className="w-full px-3 py-2 bg-white rounded-xl border border-gray-300 text-sm font-bold text-[#2D4739]"
              >
                <option value={0}>0% (Exempt)</option>
                <option value={5}>5% (Standard Restaurant GST)</option>
                <option value={18}>18% (Luxury / AC Pub GST)</option>
              </select>
            </div>
            <span className="text-[11px] text-gray-500 block">
              Calculated tax: ₹{billResult.totalTax}
            </span>
          </div>

          {/* Service Charge */}
          <div className="p-4 bg-[#FAF6EE] rounded-2xl border border-[#E5DEC9] space-y-2">
            <span className="text-xs font-bold text-gray-700 block">Service Charge</span>
            <div className="flex items-center gap-2">
              <select
                value={adjustments.find((a) => a.type === 'service_charge')?.value || 0}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  const sc = adjustments.find((a) => a.type === 'service_charge');
                  if (sc) updateAdjustment(sc.id, { value: val });
                }}
                className="w-full px-3 py-2 bg-white rounded-xl border border-gray-300 text-sm font-bold text-[#2D4739]"
              >
                <option value={0}>0% (None)</option>
                <option value={5}>5%</option>
                <option value={10}>10%</option>
              </select>
            </div>
            <span className="text-[11px] text-gray-500 block">
              Calculated charge: ₹{billResult.totalServiceCharge}
            </span>
          </div>

          {/* Discounts */}
          <div className="p-4 bg-[#FAF6EE] rounded-2xl border border-[#E5DEC9] space-y-2">
            <span className="text-xs font-bold text-gray-700 block">Total Discount (₹)</span>
            <input
              type="number"
              min="0"
              value={adjustments.find((a) => a.type === 'discount')?.value || 0}
              onChange={(e) => {
                const val = Number(e.target.value);
                const disc = adjustments.find((a) => a.type === 'discount');
                if (disc) updateAdjustment(disc.id, { value: val });
              }}
              className="w-full px-3 py-2 bg-white rounded-xl border border-gray-300 text-sm font-bold text-emerald-700"
            />
            <span className="text-[11px] text-emerald-700 font-semibold block">
              Deducts -₹{billResult.totalDiscount} proportionally
            </span>
          </div>

          {/* Tip */}
          <div className="p-4 bg-[#FAF6EE] rounded-2xl border border-[#E5DEC9] space-y-2">
            <span className="text-xs font-bold text-gray-700 block">Staff Tip (₹)</span>
            <input
              type="number"
              min="0"
              value={adjustments.find((a) => a.type === 'tip')?.value || 0}
              onChange={(e) => {
                const val = Number(e.target.value);
                const tip = adjustments.find((a) => a.type === 'tip');
                if (tip) updateAdjustment(tip.id, { value: val });
              }}
              className="w-full px-3 py-2 bg-white rounded-xl border border-gray-300 text-sm font-bold text-[#2D4739]"
            />
            <span className="text-[11px] text-gray-500 block">
              Distributed fairly: +₹{billResult.totalTip}
            </span>
          </div>
        </div>
      </div>

      {/* STEP 5 & 6: FINAL RECONCILED BILL SUMMARY */}
      <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-[#FEF7D2]/40 via-white to-[#FCE9DF]/40 border-2 border-[#2D4739] shadow-xl space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E8E2D5]">
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#2D4739] text-white uppercase tracking-wider">
              Step 5 & 6: Verified Settlement
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-black text-[#2D4739] mt-2">
              Individual Payable Summary
            </h2>
          </div>

          {/* Reconciliation verification badge */}
          <div className="flex items-center gap-2">
            {billResult.isReconciled ? (
              <div className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-full text-xs font-bold">
                <CheckCircle className="w-4 h-4 text-emerald-700" />
                <span>100% Reconciled (Paise-Perfect)</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-xs font-bold">
                <AlertTriangle className="w-4 h-4 text-amber-700" />
                <span>Unassigned Items Detected</span>
              </div>
            )}
          </div>
        </div>

        {/* Grand Total Bar */}
        <div className="p-4 sm:p-6 bg-white rounded-2xl border border-[#E5DEC9] shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Grand Total Bill
            </span>
            <div className="text-3xl sm:text-4xl font-serif font-black text-[#2D4739]">
              ₹{billResult.grandTotal}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Food: ₹{billResult.itemsSubtotal} • Taxes: ₹{billResult.totalTax} • Service: ₹{billResult.totalServiceCharge} • Tip: ₹{billResult.totalTip} • Discount: -₹{billResult.totalDiscount}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={copyWhatsApp}
              className="px-4 py-2.5 bg-[#25D366] hover:bg-[#20BA5A] text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm"
            >
              <Share2 className="w-4 h-4" />
              <span>{copiedSummary ? 'Copied to Clipboard!' : 'Share via WhatsApp'}</span>
            </button>
          </div>
        </div>

        {/* Individual Participant Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {billResult.participantSummaries.map((summary) => {
            const isPaid = summary.participant.paid;
            const upiLink = generateUpiLink(
              payeeUpi,
              payeeName,
              summary.finalPayable,
              `WhereTo Split for ${summary.participant.name}`
            );

            return (
              <div
                key={summary.participant.id}
                className={`p-5 rounded-3xl bg-white border transition-all duration-300 flex flex-col justify-between ${
                  isPaid
                    ? 'border-emerald-300 ring-2 ring-emerald-100'
                    : 'border-[#E8E2D5] shadow-sm hover:shadow-md'
                }`}
              >
                <div>
                  {/* Top Bar: Name, Diet badge, Paid toggle */}
                  <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                    <div>
                      <h4 className="font-bold text-base text-[#2D4739]">
                        {summary.participant.name}
                      </h4>
                      <span className="text-[10px] font-semibold text-gray-400 uppercase">
                        {summary.participant.dietaryPreference}
                      </span>
                    </div>

                    <button
                      onClick={() => togglePaidStatus(summary.participant.id)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition flex items-center gap-1 ${
                        isPaid
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {isPaid && <Check className="w-3 h-3 text-emerald-700" />}
                      <span>{isPaid ? 'Paid' : 'Unpaid'}</span>
                    </button>
                  </div>

                  {/* Consumed items breakdown */}
                  <div className="py-3 space-y-1.5 text-xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                      Consumed Items ({summary.consumedItems.length}):
                    </span>
                    {summary.consumedItems.length === 0 ? (
                      <span className="text-gray-400 italic text-[11px]">No items assigned</span>
                    ) : (
                      summary.consumedItems.map((ci, idx) => (
                        <div key={idx} className="flex justify-between text-gray-700 text-[11px]">
                          <span className="truncate max-w-[140px]">• {ci.item.name}</span>
                          <span className="font-semibold shrink-0">₹{ci.shareCost}</span>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Item Subtotal and Adjustments */}
                  <div className="pt-2 border-t border-gray-100 space-y-1 text-[11px] text-gray-500">
                    <div className="flex justify-between">
                      <span>Item Subtotal:</span>
                      <span className="font-medium text-gray-800">₹{summary.itemSubtotal}</span>
                    </div>
                    {summary.taxContribution > 0 && (
                      <div className="flex justify-between">
                        <span>Taxes (GST):</span>
                        <span>+₹{summary.taxContribution}</span>
                      </div>
                    )}
                    {summary.serviceChargeContribution > 0 && (
                      <div className="flex justify-between">
                        <span>Service Charge:</span>
                        <span>+₹{summary.serviceChargeContribution}</span>
                      </div>
                    )}
                    {summary.discountDeduction > 0 && (
                      <div className="flex justify-between text-emerald-700 font-medium">
                        <span>Discount:</span>
                        <span>-₹{summary.discountDeduction}</span>
                      </div>
                    )}
                    {summary.tipContribution > 0 && (
                      <div className="flex justify-between">
                        <span>Tip:</span>
                        <span>+₹{summary.tipContribution}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Final Payable Amount & UPI settle */}
                <div className="mt-4 pt-4 border-t border-[#E8E2D5] space-y-3">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-bold text-gray-500">Payable:</span>
                    <span className="text-2xl font-serif font-black text-[#2D4739]">
                      ₹{summary.finalPayable}
                    </span>
                  </div>

                  <a
                    href={upiLink}
                    className="w-full py-2 bg-[#2D4739] hover:bg-[#1E3327] text-white text-xs font-bold rounded-xl text-center block transition shadow-sm"
                  >
                    Pay with UPI (GPay/PhonePe)
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* UPI Payee Settings Pill */}
        <div className="p-4 bg-white rounded-2xl border border-[#E5DEC9] flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2">
            <QrCode className="w-4 h-4 text-[#EE7A65]" />
            <span className="font-semibold text-gray-700">Organizer UPI ID for Settlements:</span>
            <input
              type="text"
              value={payeeUpi}
              onChange={(e) => setPayeeUpi(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-gray-300 font-mono text-xs focus:outline-none"
            />
          </div>

          <div className="text-gray-400 text-[11px]">
            UPI deep link works directly on mobile browsers with Google Pay, PhonePe, Paytm, or BHIM.
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SplitBillPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-gray-500">Loading bill splitter...</div>}>
      <SplitBillContent />
    </Suspense>
  );
}
