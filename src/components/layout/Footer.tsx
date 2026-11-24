import Link from 'next/link';
import { Compass, Heart, ShieldCheck, MapPin } from 'lucide-react';
import { BHOPAL_LOCALITIES } from '@/data/bhopalPlaces';

export function Footer() {
  return (
    <footer className="bg-[#1E3327] text-white pt-16 pb-12 border-t border-[#2D4739]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#7E9F88] flex items-center justify-center text-[#1E3327]">
                <Compass className="w-5 h-5" />
              </div>
              <span className="text-2xl font-serif font-black tracking-tight text-white">
                WhereTo<span className="text-[#EE7A65]">?</span>
              </span>
            </Link>
            <p className="text-sm text-gray-300 leading-relaxed max-w-sm">
              Discover aesthetic cafes, plan your group budget, navigate with Google Maps, and split the bill item-by-item with mathematical precision.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#A8C7B2]">
              <MapPin className="w-3.5 h-3.5 text-[#EE7A65]" />
              <span>Initial launch in Bhopal, Madhya Pradesh • Expandable pan-India</span>
            </div>
            <div className="pt-2 flex items-center gap-2 text-xs text-gray-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Verified menus & transparent price indicators</span>
            </div>
          </div>

          {/* Core Features */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#A8C7B2] mb-4">
              Platform Features
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li>
                <Link href="/explore" className="hover:text-white transition">
                  Cafe Discovery
                </Link>
              </li>
              <li>
                <Link href="/budget-finder" className="hover:text-white transition">
                  Smart Budget Finder
                </Link>
              </li>
              <li>
                <Link href="/split-bill" className="hover:text-white transition">
                  Intelligent Split Bill
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-white transition">
                  Compare Restaurants
                </Link>
              </li>
              <li>
                <Link href="/outings" className="hover:text-white transition">
                  Group Outing Planner
                </Link>
              </li>
              <li>
                <Link href="/saved" className="hover:text-white transition">
                  Saved Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Bhopal Localities */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#A8C7B2] mb-4">
              Bhopal Localities
            </h4>
            <ul className="space-y-2 text-sm text-gray-300">
              {BHOPAL_LOCALITIES.slice(0, 6).map((loc) => (
                <li key={loc}>
                  <Link
                    href={`/explore?locality=${encodeURIComponent(loc)}`}
                    className="hover:text-white transition"
                  >
                    {loc}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Support */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#A8C7B2] mb-4">
              About & Trust
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li>
                <Link href="/about" className="hover:text-white transition">
                  About WhereTo?
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-white transition">
                  User Preferences
                </Link>
              </li>
              <li>
                <a
                  href="https://maps.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition"
                >
                  Google Maps Platform
                </a>
              </li>
              <li>
                <a
                  href="https://www.openstreetmap.org/copyright"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition text-[#A8C7B2]"
                >
                  Map data © OpenStreetMap (ODbL)
                </a>
              </li>
              <li>
                <span className="inline-block mt-2 px-2.5 py-1 bg-white/10 rounded-lg text-xs text-emerald-300 font-mono">
                  v1.0.0 Bhopal Edition
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer & Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-4">
          <p>
            © {new Date().getFullYear()} WhereTo? Technologies. Built for food lovers, friends & smart outing planners.
          </p>
          <div className="flex items-center gap-1 text-gray-400">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-[#EE7A65] fill-[#EE7A65]" />
            <span>for great memories & fair splits</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
