'use client';

import { useState, useEffect } from 'react';
import { OutingPlan, Restaurant } from '@/types';
import { BHOPAL_RESTAURANTS } from '@/data/bhopalPlaces';

const OUTINGS_STORAGE_KEY = 'whereto_outings_v1';

const INITIAL_OUTINGS: OutingPlan[] = [
  {
    id: 'outing-weekend-bhopal-cafe',
    title: 'Saturday Evening Aesthetic Cafe Hangout',
    date: '2026-11-28',
    time: '05:30 PM',
    locality: 'Arera Colony',
    targetBudget: 1800,
    organizerName: 'Priya Sharma',
    shortlistedRestaurants: [
      BHOPAL_RESTAURANTS[0], // The Ten Suits
      BHOPAL_RESTAURANTS[1], // Nature's Yard
      BHOPAL_RESTAURANTS[4], // Cafe Amado
    ],
    votes: {
      'bhopal-ten-suits': ['Priya Sharma', 'Rahul V.', 'Ayesha Khan'],
      'bhopal-natures-yard': ['Sameer Joshi', 'Tanvi P.'],
      'bhopal-cafe-amado': ['Priya Sharma'],
    },
    winningRestaurantId: 'bhopal-ten-suits',
    status: 'voting',
    createdAt: new Date().toISOString(),
  },
];

export function useOutings() {
  const [outings, setOutings] = useState<OutingPlan[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(OUTINGS_STORAGE_KEY);
      if (stored) {
        setOutings(JSON.parse(stored));
      } else {
        setOutings(INITIAL_OUTINGS);
        localStorage.setItem(OUTINGS_STORAGE_KEY, JSON.stringify(INITIAL_OUTINGS));
      }
    } catch {
      setOutings(INITIAL_OUTINGS);
    }
    setIsLoaded(true);
  }, []);

  const saveOutings = (newOutings: OutingPlan[]) => {
    setOutings(newOutings);
    try {
      localStorage.setItem(OUTINGS_STORAGE_KEY, JSON.stringify(newOutings));
    } catch (e) {
      console.warn(e);
    }
  };

  const createOuting = (
    title: string,
    locality: string,
    targetBudget: number,
    organizerName: string,
    date: string,
    time: string,
    initialRestaurants: Restaurant[] = []
  ) => {
    const newOuting: OutingPlan = {
      id: 'outing-' + Math.random().toString(36).substring(2, 9),
      title,
      locality,
      targetBudget,
      organizerName,
      date,
      time,
      shortlistedRestaurants: initialRestaurants,
      votes: {},
      status: 'voting',
      createdAt: new Date().toISOString(),
    };

    const updated = [newOuting, ...outings];
    saveOutings(updated);
    return newOuting;
  };

  const voteForRestaurant = (outingId: string, restaurantId: string, voterName: string) => {
    const updated = outings.map((outing) => {
      if (outing.id !== outingId) return outing;

      const votes = { ...outing.votes };
      const currentVoters = votes[restaurantId] || [];

      if (currentVoters.includes(voterName)) {
        // Toggle off
        votes[restaurantId] = currentVoters.filter((v) => v !== voterName);
      } else {
        // Vote
        votes[restaurantId] = [...currentVoters, voterName];
      }

      // Check leader
      let maxVotes = 0;
      let leaderId: string | undefined = undefined;
      Object.entries(votes).forEach(([rId, voterList]) => {
        if (voterList.length > maxVotes) {
          maxVotes = voterList.length;
          leaderId = rId;
        }
      });

      return {
        ...outing,
        votes,
        winningRestaurantId: leaderId,
      };
    });

    saveOutings(updated);
  };

  const addRestaurantToOuting = (outingId: string, restaurant: Restaurant) => {
    const updated = outings.map((outing) => {
      if (outing.id !== outingId) return outing;
      if (outing.shortlistedRestaurants.some((r) => r.id === restaurant.id)) return outing;
      return {
        ...outing,
        shortlistedRestaurants: [...outing.shortlistedRestaurants, restaurant],
      };
    });
    saveOutings(updated);
  };

  return {
    outings,
    isLoaded,
    createOuting,
    voteForRestaurant,
    addRestaurantToOuting,
  };
}
