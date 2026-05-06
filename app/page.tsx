"use client";

import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { GoalPresets } from "@/components/GoalPresets";
import { HistoryList } from "@/components/HistoryList";
import { ProgressRing } from "@/components/ProgressRing";
import { formatClockDuration, formatDuration, getAverageHours, getBestHours } from "@/lib/fasting";
import { useFastingState } from "@/lib/useFastingState";

export default function Home() {
  const fasting = useFastingState();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const activeStartedAt = fasting.activeFast ? new Date(fasting.activeFast.startedAt).getTime() : null;
  const goalHours = fasting.activeFast?.goalHours ?? fasting.selectedGoalHours;
  const elapsedMs = activeStartedAt ? now - activeStartedAt : 0;
  const goalMs = goalHours * 3600000;
  const progress = elapsedMs / goalMs;
  const remainingMs = Math.max(goalMs - elapsedMs, 0);

  const summary = useMemo(
    () => ({
      completed: fasting.history.length,
      best: getBestHours(fasting.history),
      average: getAverageHours(fasting.history)
    }),
    [fasting.history]
  );

  return (
    <AppShell active="timer">
      <div className="flex flex-1 flex-col gap-6">
        <ProgressRing
          elapsedLabel={fasting.activeFast ? formatClockDuration(elapsedMs) : `${goalHours}h`}
          goalLabel={`${goalHours}h`}
          isActive={Boolean(fasting.activeFast)}
          progress={fasting.activeFast ? progress : 0}
        />

        <section className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg border border-white/10 bg-white/[0.035] px-3 py-4">
            <p className="text-xs text-fog/50">Sessions</p>
            <p className="mt-1 font-mono text-xl text-fog">{summary.completed}</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/[0.035] px-3 py-4">
            <p className="text-xs text-fog/50">Best</p>
            <p className="mt-1 font-mono text-xl text-fog">{summary.best.toFixed(1)}h</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/[0.035] px-3 py-4">
            <p className="text-xs text-fog/50">Avg</p>
            <p className="mt-1 font-mono text-xl text-fog">{summary.average.toFixed(1)}h</p>
          </div>
        </section>

        <section className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-fog">Goal</h2>
              <p className="mt-1 text-sm text-fog/55">
                {fasting.activeFast ? `${formatDuration(remainingMs)} remaining` : "Choose a fasting window"}
              </p>
            </div>
            <p className="font-mono text-sm text-mint">{Math.min(progress * 100, 100).toFixed(0)}%</p>
          </div>
          <GoalPresets
            disabled={Boolean(fasting.activeFast)}
            onSelect={fasting.setGoal}
            selectedGoalHours={fasting.selectedGoalHours}
          />
        </section>

        <section className="grid grid-cols-2 gap-3">
          <button
            className="min-h-14 rounded-lg bg-mint px-5 py-4 font-semibold text-ink shadow-glow transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            disabled={Boolean(fasting.activeFast)}
            onClick={fasting.startFast}
            type="button"
          >
            Start Fast
          </button>
          <button
            className="min-h-14 rounded-lg border border-clay/60 bg-clay/12 px-5 py-4 font-semibold text-clay transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            disabled={!fasting.activeFast}
            onClick={fasting.endFast}
            type="button"
          >
            End Fast
          </button>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-fog">History</h2>
            <span className="text-xs text-fog/45">Local only</span>
          </div>
          <HistoryList history={fasting.history} />
        </section>
      </div>
    </AppShell>
  );
}
