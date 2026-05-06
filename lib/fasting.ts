export type FastPreset = {
  label: string;
  hours: number;
  description: string;
};

export type FastingSession = {
  id: string;
  startedAt: string;
  endedAt: string;
  goalHours: number;
};

export type ActiveFast = {
  startedAt: string;
  goalHours: number;
};

export type FastingState = {
  activeFast: ActiveFast | null;
  selectedGoalHours: number;
  history: FastingSession[];
};

export const FASTING_STORAGE_KEY = "app02-fastingcounter-state";

export const FAST_PRESETS: FastPreset[] = [
  { label: "12:12", hours: 12, description: "Gentle reset" },
  { label: "14:10", hours: 14, description: "Steady routine" },
  { label: "16:8", hours: 16, description: "Daily classic" },
  { label: "18:6", hours: 18, description: "Focused fast" },
  { label: "20:4", hours: 20, description: "Deep window" }
];

export const DEFAULT_FASTING_STATE: FastingState = {
  activeFast: null,
  selectedGoalHours: 16,
  history: []
};

export function formatDuration(totalMilliseconds: number) {
  const safeMs = Math.max(0, totalMilliseconds);
  const totalMinutes = Math.floor(safeMs / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  }

  return `${hours}h ${minutes.toString().padStart(2, "0")}m`;
}

export function formatClockDuration(totalMilliseconds: number) {
  const safeMs = Math.max(0, totalMilliseconds);
  const totalSeconds = Math.floor(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

export function getSessionHours(session: FastingSession) {
  return (new Date(session.endedAt).getTime() - new Date(session.startedAt).getTime()) / 3600000;
}

export function getAverageHours(history: FastingSession[]) {
  if (history.length === 0) {
    return 0;
  }

  return history.reduce((sum, session) => sum + getSessionHours(session), 0) / history.length;
}

export function getBestHours(history: FastingSession[]) {
  return history.reduce((best, session) => Math.max(best, getSessionHours(session)), 0);
}

export function getCompletionRate(history: FastingSession[]) {
  if (history.length === 0) {
    return 0;
  }

  const completed = history.filter((session) => getSessionHours(session) >= session.goalHours).length;
  return Math.round((completed / history.length) * 100);
}

export function getChartData(history: FastingSession[]) {
  return [...history]
    .sort((a, b) => new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime())
    .slice(-14)
    .map((session) => ({
      date: new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(session.startedAt)),
      hours: Number(getSessionHours(session).toFixed(1)),
      goal: session.goalHours
    }));
}

export function parseStoredState(rawState: string | null): FastingState {
  if (!rawState) {
    return DEFAULT_FASTING_STATE;
  }

  try {
    const parsed = JSON.parse(rawState) as Partial<FastingState>;
    return {
      activeFast: parsed.activeFast?.startedAt && parsed.activeFast.goalHours ? parsed.activeFast : null,
      selectedGoalHours: parsed.selectedGoalHours ?? DEFAULT_FASTING_STATE.selectedGoalHours,
      history: Array.isArray(parsed.history) ? parsed.history : []
    };
  } catch {
    return DEFAULT_FASTING_STATE;
  }
}
