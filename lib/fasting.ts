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
  plannedStartAt: string | null;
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
  plannedStartAt: null,
  selectedGoalHours: 16,
  history: []
};

export type TimeValidationResult = {
  isValid: boolean;
  message: string | null;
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

export function getSessionProgress(session: FastingSession) {
  return Math.min(Math.round((getSessionHours(session) / session.goalHours) * 100), 100);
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

export function getCurrentStreak(history: FastingSession[]) {
  const sortedHistory = [...history].sort(
    (a, b) => new Date(b.endedAt).getTime() - new Date(a.endedAt).getTime()
  );

  let streak = 0;
  for (const session of sortedHistory) {
    if (getSessionHours(session) < session.goalHours) {
      break;
    }
    streak += 1;
  }

  return streak;
}

export function getLongestStreak(history: FastingSession[]) {
  const sortedHistory = [...history].sort(
    (a, b) => new Date(a.endedAt).getTime() - new Date(b.endedAt).getTime()
  );
  let longest = 0;
  let current = 0;

  for (const session of sortedHistory) {
    if (getSessionHours(session) >= session.goalHours) {
      current += 1;
      longest = Math.max(longest, current);
    } else {
      current = 0;
    }
  }

  return longest;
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

export function toDateTimeInputValue(isoDate: string | null) {
  const date = isoDate ? new Date(isoDate) : new Date();
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
  const timezoneOffsetMs = safeDate.getTimezoneOffset() * 60000;
  return new Date(safeDate.getTime() - timezoneOffsetMs).toISOString().slice(0, 16);
}

export function fromDateTimeInputValue(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

export function formatReadableDateTime(isoDate: string) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return "Invalid time";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

export function validateStartTime(startedAt: string): TimeValidationResult {
  const startMs = new Date(startedAt).getTime();

  if (Number.isNaN(startMs)) {
    return { isValid: false, message: "Choose a valid start time." };
  }

  if (startMs > Date.now()) {
    return { isValid: false, message: "Start time cannot be in the future." };
  }

  return { isValid: true, message: null };
}

export function validateSessionTimes(startedAt: string, endedAt: string): TimeValidationResult {
  const startValidation = validateStartTime(startedAt);
  if (!startValidation.isValid) {
    return startValidation;
  }

  const startMs = new Date(startedAt).getTime();
  const endMs = new Date(endedAt).getTime();

  if (Number.isNaN(endMs)) {
    return { isValid: false, message: "Choose a valid end time." };
  }

  if (endMs < startMs) {
    return { isValid: false, message: "End time cannot be before start time." };
  }

  if (endMs > Date.now()) {
    return { isValid: false, message: "End time cannot be in the future." };
  }

  return { isValid: true, message: null };
}

export function parseStoredState(rawState: string | null): FastingState {
  if (!rawState) {
    return DEFAULT_FASTING_STATE;
  }

  try {
    const parsed = JSON.parse(rawState) as Partial<FastingState>;
    return {
      activeFast: parsed.activeFast?.startedAt && parsed.activeFast.goalHours ? parsed.activeFast : null,
      plannedStartAt: parsed.plannedStartAt ?? null,
      selectedGoalHours: parsed.selectedGoalHours ?? DEFAULT_FASTING_STATE.selectedGoalHours,
      history: Array.isArray(parsed.history) ? parsed.history : []
    };
  } catch {
    return DEFAULT_FASTING_STATE;
  }
}
