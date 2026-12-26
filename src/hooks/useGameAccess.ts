"use client";

import { useEffect, useState } from "react";

/** What every per-play game's `/eligibility` route answers. */
export type GameEligibility = {
  isPro: boolean;
  neuronsBalance: number;
  cost: number;
  freeGameAvailableToday: boolean;
};

export type GameAccess = {
  /** True until the eligibility request has answered. */
  loading: boolean;
  cost: number;
  /** A Pro's first game of the day: nothing is debited. */
  freeToday: boolean;
  /** Null when the request failed. */
  balance: number | null;
  /** Neurons short of the price; 0 when the player can start. */
  missing: number;
};

/**
 * Reads a game's eligibility once, when its start screen mounts. If the
 * request fails the player may still try: the create route is what debits.
 */
export function useGameAccess<T extends GameEligibility = GameEligibility>(
  url: string,
  fallbackCost: number
): GameAccess & { eligibility: T | null } {
  const [eligibility, setEligibility] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`eligibility ${res.status}`);
        return res.json() as Promise<T>;
      })
      .then((data) => {
        if (!cancelled) setEligibility(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  const cost = eligibility?.cost ?? fallbackCost;
  const freeToday = eligibility?.freeGameAvailableToday ?? false;
  const balance = eligibility?.neuronsBalance ?? null;
  const missing = balance === null || freeToday ? 0 : Math.max(0, cost - balance);

  return { eligibility, loading, cost, freeToday, balance, missing };
}
