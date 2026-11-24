'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Compass,
  Wallet,
  Receipt,
  Heart,
  Scale,
  Users,
  MapPin,
  Menu,
  X,
  User,
  ChevronDown,
} from 'lucide-react';
import { useSavedPlaces } from '@/lib/useSavedPlaces';
import { useAuth } from '@/lib/useAuth';
import { AuthModal } from '@/components/ui/AuthModal';
import { BHOPAL_LOCALITIES } from '@/data/bhopalPlaces';

export function Navbar() {
  const pathname = usePathname();
  const { savedIds } = useSavedPlaces();
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [localityDropdownOpen, setLocalityDropdownOpen] = useState(false);
  const [selectedLocality, setSelectedLocality] = useState('Bhopal, MP');

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/explore', label: 'Explore', icon: Compass },
    { href: '/budget-finder', label: 'Budget Finder', icon: Wallet },
    { href: '/split-bill', label: 'Split Bill', icon: Receipt },
    { href: '/compare', label: 'Compare', icon: Scale },
    { href: '/outings', label: 'Outings', icon: Users },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full glass-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <div className="flex items-center gap-6">
              <Link href="/" className="flex items-center gap-2.5 group">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#2D4739] to-[#587561] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
                  <Compass className="w-5 h-5 animate-spin-slow" />
                </div>
                <div>
                  <span className="text-2xl font-serif font-black tracking-tight text-[#2D4739]">
                    WhereTo<span className="text-[#EE7A65]">?</span>
                  </span>
                  <span className="hidden sm:block text-[10px] tracking-wider uppercase font-semibold text-[#7E9F88] -mt-1">
                    Discover • Decide • Divide
                  </span>
                </div>
              </Link>

              {/* Location Selector Pill */}
              <div className="relative hidden md:block">
                <button
                  onClick={() => setLocalityDropdownOpen(!localityDropdownOpen)}
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F5F1E8] hover:bg-[#EFE8D8] border border-[#E0D7C5] text-xs font-semibold text-[#2D4739] transition"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#EE7A65]" />
                  <span>{selectedLocality}</span>
                  <ChevronDown className="w-3 h-3 text-gray-500" />
                </button>

                {localityDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-56 rounded-2xl bg-white shadow-xl border border-[#E8E2D5] py-2 z-50 animate-fade-in">
                    <div className="px-3 py-1.5 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                      Popular Bhopal Hubs
                    </div>
                    {BHOPAL_LOCALITIES.map((loc) => (
                      <button
                        key={loc}
                        onClick={() => {
                          setSelectedLocality(`${loc}, Bhopal`);
                          setLocalityDropdownOpen(false);
                        }}
                        className="w-full text-left px-3.5 py-2 text-xs text-gray-700 hover:bg-[#F7F4EC] hover:text-[#2D4739] font-medium flex items-center justify-between"
                      >
                        <span>{loc}</span>
                        {selectedLocality.includes(loc) && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#7E9F88]" />
                        )}
                      </button>
                    ))}
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <Link
                        href="/explore"
                        onClick={() => setLocalityDropdownOpen(false)}
                        className="block px-3.5 py-1.5 text-xs text-[#587561] font-semibold hover:underline"
                      >
                        View all localities →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-[#2D4739] text-white shadow-sm'
                        : 'text-gray-700 hover:text-[#2D4739] hover:bg-[#F2ECE1]'
                    }`}
                  >
                    {Icon && <Icon className="w-3.5 h-3.5" />}
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Right Actions: Saved Places & Profile */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Saved Places button */}
              <Link
                href="/saved"
                className={`relative flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition ${
                  pathname === '/saved'
                    ? 'bg-[#FCE9DF] text-[#DF7658]'
                    : 'bg-[#FAF6EE] text-[#4A5568] hover:bg-[#F2ECE1] border border-[#E5DEC9]'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${savedIds.length > 0 ? 'text-[#EE7A65] fill-[#EE7A65]' : ''}`} />
                <span className="hidden sm:inline">Saved</span>
                {savedIds.length > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-[#EE7A65] text-white font-bold">
                    {savedIds.length}
                  </span>
                )}
              </Link>

              {/* Profile / Auth trigger */}
              <button
                onClick={() => setAuthModalOpen(true)}
                className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-2 rounded-full bg-[#E8E3F5] hover:bg-[#DDD6ED] text-[#2D4739] transition text-xs font-semibold"
              >
                <div className="w-6 h-6 rounded-full bg-[#2D4739] text-white flex items-center justify-center text-xs font-bold">
                  {user?.fullName?.charAt(0).toUpperCase() || 'U'}
                </div>
                <span className="hidden sm:inline max-w-[100px] truncate">
                  {user?.isGuest ? 'Guest' : user?.fullName || 'Profile'}
                </span>
              </button>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl text-gray-700 hover:bg-[#F2ECE1] transition"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E8E2D5] bg-[#FDFBF7] px-4 pt-3 pb-6 animate-fade-in shadow-xl">
            {/* Mobile locality picker */}
            <div className="mb-4 p-3 bg-[#F5F1E8] rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#2D4739]">
                <MapPin className="w-4 h-4 text-[#EE7A65]" />
                <span>City: Bhopal, MP</span>
              </div>
              <Link
                href="/explore"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs text-[#587561] font-semibold underline"
              >
                Change
              </Link>
            </div>

            <div className="flex flex-col gap-1.5">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition ${
                      isActive
                        ? 'bg-[#2D4739] text-white'
                        : 'text-gray-700 hover:bg-[#F2ECE1]'
                    }`}
                  >
                    {Icon && <Icon className="w-4 h-4" />}
                    <span>{link.label}</span>
                  </Link>
                );
              })}

              <Link
                href="/saved"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold text-gray-700 hover:bg-[#F2ECE1]"
              >
                <div className="flex items-center gap-3">
                  <Heart className="w-4 h-4 text-[#EE7A65]" />
                  <span>Saved Places</span>
                </div>
                {savedIds.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs bg-[#EE7A65] text-white font-bold">
                    {savedIds.length}
                  </span>
                )}
              </Link>

              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-gray-700 hover:bg-[#F2ECE1]"
              >
                <span>About WhereTo?</span>
              </Link>

              <div className="pt-2 border-t border-gray-200 mt-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setAuthModalOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#E8E3F5] text-[#2D4739] text-sm font-semibold"
                >
                  <User className="w-4 h-4" />
                  <span>{user?.isGuest ? 'Sign In / Register' : 'My Account'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Auth Modal */}
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </>
  );
}
