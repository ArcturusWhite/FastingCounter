"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DEFAULT_FASTING_STATE,
  FASTING_STORAGE_KEY,
  FastingSession,
  FastingState,
  parseStoredState
} from "@/lib/fasting";

export function useFastingState() {
  const [state, setState] = useState<FastingState>(DEFAULT_FASTING_STATE);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setState(parseStoredState(window.localStorage.getItem(FASTING_STORAGE_KEY)));
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    window.localStorage.setItem(FASTING_STORAGE_KEY, JSON.stringify(state));
  }, [isLoaded, state]);

  return useMemo(
    () => ({
      ...state,
      isLoaded,
      setGoal(hours: number) {
        setState((current) => ({
          ...current,
          selectedGoalHours: hours,
          activeFast: current.activeFast ? { ...current.activeFast, goalHours: hours } : current.activeFast
        }));
      },
      startFast() {
        setState((current) => ({
          ...current,
          activeFast: {
            startedAt: new Date().toISOString(),
            goalHours: current.selectedGoalHours
          }
        }));
      },
      endFast() {
        setState((current) => {
          if (!current.activeFast) {
            return current;
          }

          const session: FastingSession = {
            id: crypto.randomUUID(),
            startedAt: current.activeFast.startedAt,
            endedAt: new Date().toISOString(),
            goalHours: current.activeFast.goalHours
          };

          return {
            ...current,
            activeFast: null,
            history: [session, ...current.history]
          };
        });
      },
      clearHistory() {
        setState((current) => ({ ...current, history: [] }));
      }
    }),
    [isLoaded, state]
  );
}
