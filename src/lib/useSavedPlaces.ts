'use client';

import { useState, useEffect, useCallback } from 'react';
import { Restaurant } from '@/types';
import { BHOPAL_RESTAURANTS } from '@/data/bhopalPlaces';
import { supabase, isSupabaseConfigured } from './supabase';

const LOCAL_STORAGE_KEY = 'whereto_saved_places_v1';

export function useSavedPlaces() {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [savedRestaurants, setSavedRestaurants] = useState<Restaurant[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Initialize from LocalStorage or Supabase
  useEffect(() => {
    try {
      const local = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (local) {
        const parsed = JSON.parse(local) as string[];
        setSavedIds(parsed);
      }
    } catch (e) {
      console.warn('Could not read saved places from localStorage:', e);
    }
    setIsLoaded(true);
  }, []);

  // Update restaurants array whenever savedIds change
  useEffect(() => {
    const list = BHOPAL_RESTAURANTS.filter((r) => savedIds.includes(r.id));
    setSavedRestaurants(list);
  }, [savedIds]);

  const toggleSave = useCallback((restaurantId: string) => {
    setSavedIds((prev) => {
      let updated: string[];
      if (prev.includes(restaurantId)) {
        updated = prev.filter((id) => id !== restaurantId);
      } else {
        updated = [...prev, restaurantId];
      }

      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.warn('Could not persist to localStorage:', e);
      }

      // If Supabase is connected and user is logged in, sync to database
      if (isSupabaseConfigured && supabase) {
        const client = supabase;
        client.auth.getUser().then(({ data: { user } }) => {
          if (user) {
            if (updated.includes(restaurantId)) {
              client
                .from('saved_places')
                .upsert({ user_id: user.id, restaurant_id: restaurantId })
                .then();
            } else {
              client
                .from('saved_places')
                .delete()
                .match({ user_id: user.id, restaurant_id: restaurantId })
                .then();
            }
          }
        });
      }

      return updated;
    });
  }, []);

  const isSaved = useCallback(
    (restaurantId: string) => savedIds.includes(restaurantId),
    [savedIds]
  );

  return {
    savedIds,
    savedRestaurants,
    toggleSave,
    isSaved,
    isLoaded,
  };
}
