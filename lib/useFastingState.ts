"use client";

import { useEffect, useMemo, useState } from "react";
import { DEFAULT_FASTING_STATE, FASTING_STORAGE_KEY, FastingSession, FastingState, parseStoredState } from "@/lib/fasting";

function createSessionId() {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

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
      setPlannedStart(startedAt: string | null) {
        setState((current) => ({
          ...current,
          plannedStartAt: startedAt
        }));
      },
      startFast() {
        setState((current) => ({
          ...current,
          plannedStartAt: null,
          activeFast: {
            startedAt: current.plannedStartAt ?? new Date().toISOString(),
            goalHours: current.selectedGoalHours
          }
        }));
      },
      adjustActiveStart(startedAt: string) {
        setState((current) => ({
          ...current,
          activeFast: current.activeFast ? { ...current.activeFast, startedAt } : current.activeFast
        }));
      },
      endFast(endedAt?: string) {
        setState((current) => {
          if (!current.activeFast) {
            return current;
          }

          const session: FastingSession = {
            id: createSessionId(),
            startedAt: current.activeFast.startedAt,
            endedAt: endedAt ?? new Date().toISOString(),
            goalHours: current.activeFast.goalHours
          };

          return {
            ...current,
            activeFast: null,
            history: [session, ...current.history]
          };
        });
      },
      updateSession(updatedSession: FastingSession) {
        setState((current) => ({
          ...current,
          history: current.history
            .map((session) => (session.id === updatedSession.id ? updatedSession : session))
            .sort((a, b) => new Date(b.endedAt).getTime() - new Date(a.endedAt).getTime())
        }));
      },
      clearHistory() {
        setState((current) => ({ ...current, history: [] }));
      }
    }),
    [isLoaded, state]
  );
}
