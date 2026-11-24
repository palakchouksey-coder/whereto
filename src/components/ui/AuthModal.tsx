'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/useAuth';
import { X, Mail, Sparkles, CheckCircle2, User, AlertCircle } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { user, signInWithEmail, signUpWithEmail, signOut, isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setStatusMessage(null);

    const res = isSignUp
      ? await signUpWithEmail(email, fullName)
      : await signInWithEmail(email);

    setLoading(false);
    setStatusMessage({
      text: res.message,
      type: res.success ? 'success' : 'error',
    });

    if (res.success && !isConfigured) {
      setTimeout(() => {
        onClose();
      }, 1200);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#E8E2D5]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-[#F7F4EC] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {user && !user.isGuest ? (
          <div className="text-center py-4">
            <div className="w-16 h-16 bg-[#E8E3F5] text-[#2D4739] rounded-full mx-auto flex items-center justify-center mb-4">
              <User className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-[#2D4739]">Signed in as</h3>
            <p className="text-sm font-medium text-gray-700 mt-1">{user.fullName || user.email}</p>
            <p className="text-xs text-gray-500">{user.email}</p>

            <div className="mt-6 flex flex-col gap-2">
              <a
                href="/profile"
                className="w-full py-2.5 px-4 bg-[#2D4739] text-white rounded-xl text-sm font-medium hover:bg-[#1E3327] transition"
              >
                Go to Profile
              </a>
              <button
                onClick={async () => {
                  await signOut();
                  onClose();
                }}
                className="w-full py-2.5 px-4 border border-red-200 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 transition"
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="p-2 bg-[#FEF7D2] text-[#8F720E] rounded-xl">
                <Sparkles className="w-5 h-5" />
              </span>
              <span className="text-xs font-semibold tracking-wider uppercase text-[#7E9F88]">
                WhereTo? Account
              </span>
            </div>

            <h3 className="text-2xl font-serif font-bold text-[#2D4739]">
              {isSignUp ? 'Create your account' : 'Welcome back'}
            </h3>
            <p className="text-sm text-gray-600 mt-1 mb-6">
              Save favorite cafes, synchronize group bills, and vote on outing shortlists.
            </p>

            {statusMessage && (
              <div
                className={`mb-4 p-3 rounded-xl flex items-start gap-2.5 text-xs font-medium ${
                  statusMessage.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {statusMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                )}
                <span>{statusMessage.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Priyanshu Sharma"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#7E9F88] text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#7E9F88] text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#2D4739] hover:bg-[#1E3327] text-white rounded-xl text-sm font-semibold shadow-md transition disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? 'Processing...' : isSignUp ? 'Sign Up' : 'Continue with Email'}
              </button>
            </form>

            <div className="mt-5 text-center">
              <button
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setStatusMessage(null);
                }}
                className="text-xs text-[#587561] hover:underline font-medium"
              >
                {isSignUp
                  ? 'Already have an account? Sign in'
                  : "Don't have an account? Sign up free"}
              </button>
            </div>

            {!isConfigured && (
              <div className="mt-4 pt-4 border-t border-gray-100 text-center">
                <p className="text-[11px] text-gray-600 bg-[#F7F4EC] px-3 py-1.5 rounded-lg inline-block">
                  ⚡ Demo Mode active: Instant sign-in without waiting for email setup.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
