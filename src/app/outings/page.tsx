'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Users,
  Calendar,
  Clock,
  MapPin,
  Plus,
  Vote,
  Sparkles,
  Share2,
  Trophy,
  ArrowRight,
  Receipt,
  Navigation,
  CheckCircle,
} from 'lucide-react';
import { useOutings } from '@/lib/useOutings';
import { BHOPAL_RESTAURANTS, BHOPAL_LOCALITIES } from '@/data/bhopalPlaces';
import { Restaurant } from '@/types';
import { getGoogleMapsNavigationUrl } from '@/lib/navigation';
import { RestaurantImage } from '@/components/ui/RestaurantImage';

export default function OutingsPage() {
  const { outings, createOuting, voteForRestaurant, addRestaurantToOuting } = useOutings();

  // Create form modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [locality, setLocality] = useState('Arera Colony');
  const [targetBudget, setTargetBudget] = useState(1500);
  const [organizerName, setOrganizerName] = useState('Priya');
  const [date, setDate] = useState('2026-11-28');
  const [time, setTime] = useState('06:00 PM');
  const [selectedPlaceIds, setSelectedPlaceIds] = useState<string[]>([
    'bhopal-ten-suits',
    'bhopal-natures-yard',
  ]);

  // Voter name for casting votes
  const [voterName, setVoterName] = useState('Me');
  const [copiedLinkOutingId, setCopiedLinkOutingId] = useState<string | null>(null);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const chosenPlaces = BHOPAL_RESTAURANTS.filter((r) =>
      selectedPlaceIds.includes(r.id)
    );

    createOuting(
      title,
      locality,
      targetBudget,
      organizerName,
      date,
      time,
      chosenPlaces
    );

    setShowCreateModal(false);
    setTitle('');
  };

  const copyShareLink = (outingId: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/outings#${outingId}`);
      setCopiedLinkOutingId(outingId);
      setTimeout(() => setCopiedLinkOutingId(null), 2000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E8E2D5]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EE7A65]">
            <Users className="w-4 h-4" />
            <span>Collaborative Decision Making</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif font-black text-[#2D4739] mt-1">
            Group Outing Planner
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 max-w-xl">
            Shortlist cafes with your friends, vote on your favorites, and eliminate the &ldquo;You decide, no you decide&rdquo; loop!
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-5 py-3 bg-[#2D4739] hover:bg-[#1E3327] text-white rounded-2xl text-xs font-bold transition flex items-center gap-2 shadow-md shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Plan New Outing</span>
        </button>
      </div>

      {/* Voter Identity Bar */}
      <div className="p-4 bg-[#FAF6EE] rounded-2xl border border-[#E5DEC9] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-600">Your Voting Nickname:</span>
          <input
            type="text"
            value={voterName}
            onChange={(e) => setVoterName(e.target.value)}
            className="px-3 py-1 bg-white rounded-xl border border-gray-300 text-xs font-bold text-[#2D4739] focus:outline-none"
          />
        </div>
        <span className="text-gray-400 text-[11px]">
          Votes are tallied dynamically per participant name.
        </span>
      </div>

      {/* Outings List */}
      <div className="space-y-8">
        {outings.map((outing) => {
          // Find winning restaurant
          const winningPlace = outing.shortlistedRestaurants.find(
            (r) => r.id === outing.winningRestaurantId
          );

          return (
            <div
              key={outing.id}
              id={outing.id}
              className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E8E2D5] shadow-lg space-y-6"
            >
              {/* Outing Meta Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-0.5 rounded-full text-[10px] font-bold bg-[#E8E3F5] text-[#584873] uppercase">
                      {outing.locality}
                    </span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-xs text-gray-500 font-medium">
                      Organized by <strong className="text-[#2D4739]">{outing.organizerName}</strong>
                    </span>
                  </div>

                  <h3 className="text-2xl font-serif font-bold text-[#2D4739]">
                    {outing.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 pt-1">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#7E9F88]" />
                      <span>{outing.date}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#7E9F88]" />
                      <span>{outing.time}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-[#2D4739]">Target Budget:</span>
                      <span>₹{outing.targetBudget}</span>
                    </div>
                  </div>
                </div>

                {/* Share Link Button */}
                <button
                  onClick={() => copyShareLink(outing.id)}
                  className="px-4 py-2 rounded-xl border border-[#D5CCBA] text-[#2D4739] hover:bg-[#FAF6EE] text-xs font-semibold flex items-center gap-2 transition self-start sm:self-auto"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#EE7A65]" />
                  <span>
                    {copiedLinkOutingId === outing.id ? 'Invite Link Copied!' : 'Share with Friends'}
                  </span>
                </button>
              </div>

              {/* Current Winner Banner */}
              {winningPlace && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-[#FEF7D2] to-[#FAF6EE] border border-[#FBEA8D] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-400 text-white flex items-center justify-center font-bold">
                      <Trophy className="w-5 h-5 fill-white" />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-[#8F720E] uppercase tracking-wider">
                        Current Top Choice
                      </div>
                      <div className="text-base font-serif font-bold text-[#2D4739]">
                        {winningPlace.name}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/places/${winningPlace.id}`}
                      className="px-3.5 py-1.5 bg-[#2D4739] text-white text-xs font-bold rounded-xl hover:bg-[#1E3327] transition"
                    >
                      View Menu
                    </Link>
                    <a
                      href={getGoogleMapsNavigationUrl(winningPlace.name, winningPlace.coordinates)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 bg-white rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50"
                      title="Navigate"
                    >
                      <Navigation className="w-3.5 h-3.5 text-[#EE7A65]" />
                    </a>
                  </div>
                </div>
              )}

              {/* Shortlist Voting Cards */}
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-500 block">
                  Shortlisted Places & Poll Votes ({outing.shortlistedRestaurants.length})
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {outing.shortlistedRestaurants.map((place) => {
                    const voterList = outing.votes[place.id] || [];
                    const hasVoted = voterList.includes(voterName);

                    return (
                      <div
                        key={place.id}
                        className={`p-4 rounded-2xl border transition-all ${
                          hasVoted
                            ? 'bg-[#F2ECE1]/50 border-[#2D4739] ring-2 ring-[#7E9F88]/30'
                            : 'bg-[#FAF6EE]/40 border-[#E5DEC9]'
                        }`}
                      >
                        <div className="flex gap-3">
                          <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-[#FAF6EE] shrink-0 border border-[#E0D7C5]">
                            <RestaurantImage
                              photo={place.coverPhoto}
                              alt={place.name}
                              category="ambience"
                              fill
                              sizes="64px"
                              className="w-full h-full"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <span className="text-[10px] font-bold uppercase text-[#7E9F88]">
                              {place.locality}
                            </span>
                            <h4 className="text-sm font-bold font-serif text-[#2D4739] truncate">
                              {place.name}
                            </h4>
                            <div className="text-xs font-semibold text-[#EE7A65]">
                              ₹{place.costForTwo} for two
                            </div>
                          </div>
                        </div>

                        {/* Vote Button & Voter Count */}
                        <div className="mt-4 pt-3 border-t border-gray-200/60 flex items-center justify-between">
                          <button
                            onClick={() => voteForRestaurant(outing.id, place.id, voterName)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                              hasVoted
                                ? 'bg-[#2D4739] text-white shadow'
                                : 'bg-white border border-[#D5CCBA] text-gray-700 hover:bg-gray-100'
                            }`}
                          >
                            <Vote className="w-3.5 h-3.5" />
                            <span>{hasVoted ? 'Voted' : 'Vote'}</span>
                          </button>

                          <div className="text-right">
                            <span className="text-xs font-black text-[#2D4739]">
                              {voterList.length} {voterList.length === 1 ? 'vote' : 'votes'}
                            </span>
                            {voterList.length > 0 && (
                              <div className="text-[10px] text-gray-400 truncate max-w-[120px]">
                                {voterList.join(', ')}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE OUTING MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#E8E2D5] space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-serif font-bold text-[#2D4739]">
              Create New Group Outing
            </h3>
            <p className="text-xs text-gray-500">
              Set the event title, date, locality, and select initial cafes for your group to vote on.
            </p>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Outing Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Sunday Brunch & Chai Adda"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#7E9F88]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Time
                  </label>
                  <input
                    type="text"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    placeholder="06:00 PM"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Locality
                  </label>
                  <select
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:outline-none"
                  >
                    {BHOPAL_LOCALITIES.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Group Target Budget (₹)
                  </label>
                  <input
                    type="number"
                    min="200"
                    step="100"
                    value={targetBudget}
                    onChange={(e) => setTargetBudget(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Organizer Name
                </label>
                <input
                  type="text"
                  required
                  value={organizerName}
                  onChange={(e) => setOrganizerName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:outline-none"
                />
              </div>

              {/* Select Initial Cafes */}
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Select Initial Shortlisted Cafes
                </label>
                <div className="space-y-1.5 max-h-36 overflow-y-auto p-2 bg-[#FAF6EE] rounded-xl border border-[#E5DEC9]">
                  {BHOPAL_RESTAURANTS.map((r) => {
                    const isChecked = selectedPlaceIds.includes(r.id);
                    return (
                      <label
                        key={r.id}
                        className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white cursor-pointer font-medium text-xs text-gray-700"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            if (isChecked) {
                              setSelectedPlaceIds(selectedPlaceIds.filter((id) => id !== r.id));
                            } else {
                              setSelectedPlaceIds([...selectedPlaceIds, r.id]);
                            }
                          }}
                          className="rounded text-[#2D4739]"
                        />
                        <span>{r.name} ({r.locality})</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#2D4739] text-white hover:bg-[#1E3327] font-bold shadow-md"
                >
                  Create & Launch Poll
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
