'use client';

import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { supabase, isSupabaseConfigured } from './supabase';

export interface UserProfile {
  id: string;
  email?: string;
  fullName?: string;
  avatarUrl?: string;
  dietaryPreference?: 'veg' | 'non-veg' | 'vegan' | 'jain' | 'no-pref';
  city?: string;
  isGuest: boolean;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  isConfigured: boolean;
  loginAsGuest: (name?: string) => void;
  signInWithEmail: (email: string) => Promise<{ success: boolean; message: string }>;
  signUpWithEmail: (email: string, fullName: string) => Promise<{ success: boolean; message: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => void;
}

const GUEST_STORAGE_KEY = 'whereto_guest_profile_v1';

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isConfigured: false,
  loginAsGuest: () => {},
  signInWithEmail: async () => ({ success: false, message: '' }),
  signUpWithEmail: async () => ({ success: false, message: '' }),
  signOut: async () => {},
  updateProfile: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 1. If Supabase is configured, listen to auth state
    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email,
            fullName: session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
            isGuest: false,
            city: 'Bhopal',
          });
        } else {
          loadGuestProfile();
        }
        setIsLoading(false);
      });

      const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email,
            fullName: session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
            isGuest: false,
            city: 'Bhopal',
          });
        } else {
          loadGuestProfile();
        }
      });

      return () => {
        authListener.subscription.unsubscribe();
      };
    } else {
      loadGuestProfile();
      setIsLoading(false);
    }
  }, []);

  const loadGuestProfile = () => {
    try {
      const stored = localStorage.getItem(GUEST_STORAGE_KEY);
      if (stored) {
        setUser(JSON.parse(stored));
      } else {
        // Default guest user
        const defaultGuest: UserProfile = {
          id: 'guest-' + Math.random().toString(36).substring(2, 9),
          fullName: 'Bhopal Explorer',
          city: 'Bhopal',
          dietaryPreference: 'no-pref',
          isGuest: true,
        };
        setUser(defaultGuest);
        localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(defaultGuest));
      }
    } catch {
      setUser({
        id: 'guest-temp',
        fullName: 'Explorer',
        isGuest: true,
      });
    }
  };

  const loginAsGuest = (name: string = 'Explorer') => {
    const guestUser: UserProfile = {
      id: 'guest-' + Math.random().toString(36).substring(2, 9),
      fullName: name,
      city: 'Bhopal',
      dietaryPreference: 'no-pref',
      isGuest: true,
    };
    setUser(guestUser);
    try {
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(guestUser));
    } catch (e) {
      console.warn(e);
    }
  };

  const signInWithEmail = async (email: string) => {
    if (!isSupabaseConfigured || !supabase) {
      // Demo simulated login
      setUser({
        id: 'demo-user-' + Math.random().toString(36).substring(2, 9),
        email,
        fullName: email.split('@')[0],
        city: 'Bhopal',
        isGuest: false,
      });
      return { success: true, message: 'Logged in successfully (Demo mode)' };
    }

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) throw error;
      return { success: true, message: 'Magic sign-in link sent to your email!' };
    } catch (err: unknown) {
      return { success: false, message: err instanceof Error ? err.message : 'Login failed' };
    }
  };

  const signUpWithEmail = async (email: string, fullName: string) => {
    if (!isSupabaseConfigured || !supabase) {
      setUser({
        id: 'demo-user-' + Math.random().toString(36).substring(2, 9),
        email,
        fullName,
        city: 'Bhopal',
        isGuest: false,
      });
      return { success: true, message: 'Account created successfully (Demo mode)' };
    }

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: window.location.origin,
        },
      });
      if (error) throw error;
      return { success: true, message: 'Verification link sent to your email!' };
    } catch (err: unknown) {
      return { success: false, message: err instanceof Error ? err.message : 'Sign-up failed' };
    }
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    loadGuestProfile();
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...updates };
      try {
        if (updated.isGuest) {
          localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(updated));
        }
      } catch (e) {
        console.warn(e);
      }
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isConfigured: isSupabaseConfigured,
        loginAsGuest,
        signInWithEmail,
        signUpWithEmail,
        signOut,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
