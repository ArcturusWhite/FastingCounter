"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  fromDateTimeInputValue,
  FastingSession,
  formatReadableDateTime,
  toDateTimeInputValue,
  validateSessionTimes,
  validateStartTime
} from "@/lib/fasting";

type TimeAdjustModalProps =
  | {
      mode: "start";
      title: string;
      description: string;
      initialStartAt: string | null;
      onClose: () => void;
      onSave: (startedAt: string) => void;
    }
  | {
      mode: "end";
      title: string;
      description: string;
      initialStartAt: string;
      initialEndAt: string;
      onClose: () => void;
      onSave: (endedAt: string) => void;
    }
  | {
      mode: "session";
      title: string;
      description: string;
      session: FastingSession;
      onClose: () => void;
      onSave: (session: FastingSession) => void;
    };

export function TimeAdjustModal(props: TimeAdjustModalProps) {
  const initialStart = props.mode === "session" ? props.session.startedAt : props.initialStartAt;
  const initialEnd = props.mode === "session" ? props.session.endedAt : props.mode === "end" ? props.initialEndAt : null;
  const [startValue, setStartValue] = useState(() => toDateTimeInputValue(initialStart));
  const [endValue, setEndValue] = useState(() => (initialEnd ? toDateTimeInputValue(initialEnd) : ""));
  const [error, setError] = useState<string | null>(null);

  const preview = useMemo(() => {
    if (props.mode === "start") {
      const startedAt = fromDateTimeInputValue(startValue);
      return startedAt ? formatReadableDateTime(startedAt) : "Choose a valid time";
    }

    const startedAt = fromDateTimeInputValue(startValue);
    const endedAt = fromDateTimeInputValue(endValue);
    if (!startedAt || !endedAt) {
      return "Choose valid times";
    }

    const durationMs = new Date(endedAt).getTime() - new Date(startedAt).getTime();
    const hours = Math.max(durationMs / 3600000, 0);
    return `${hours.toFixed(1)} fasting hours`;
  }, [endValue, props.mode, startValue]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const startedAt = fromDateTimeInputValue(startValue);

    if (props.mode === "start") {
      const validation = validateStartTime(startedAt);
      if (!validation.isValid) {
        setError(validation.message);
        return;
      }

      props.onSave(startedAt);
      return;
    }

    const endedAt = fromDateTimeInputValue(endValue);
    const validation = validateSessionTimes(startedAt, endedAt);
    if (!validation.isValid) {
      setError(validation.message);
      return;
    }

    if (props.mode === "end") {
      props.onSave(endedAt);
      return;
    }

    props.onSave({
      ...props.session,
      startedAt,
      endedAt
    });
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-black/70 px-4 pb-4 pt-12 backdrop-blur-sm sm:place-items-center">
      <form
        className="w-full max-w-md rounded-lg border border-white/10 bg-[#10130f] p-5 shadow-2xl"
        onSubmit={handleSubmit}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-fog">{props.title}</h2>
            <p className="mt-1 text-sm text-fog/55">{props.description}</p>
          </div>
          <button
            aria-label="Close modal"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/10 text-fog/65 transition hover:text-fog"
            onClick={props.onClose}
            type="button"
          >
            x
          </button>
        </div>

        <div className="space-y-4">
          {(props.mode === "start" || props.mode === "session") && (
            <label className="block">
              <span className="text-sm font-medium text-fog/75">Start time</span>
              <input
                className="mt-2 min-h-12 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 text-base text-fog outline-none transition focus:border-mint"
                max={toDateTimeInputValue(new Date().toISOString())}
                onChange={(event) => {
                  setError(null);
                  setStartValue(event.target.value);
                }}
                type="datetime-local"
                value={startValue}
              />
            </label>
          )}

          {(props.mode === "end" || props.mode === "session") && (
            <label className="block">
              <span className="text-sm font-medium text-fog/75">End time</span>
              <input
                className="mt-2 min-h-12 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 text-base text-fog outline-none transition focus:border-mint"
                max={toDateTimeInputValue(new Date().toISOString())}
                onChange={(event) => {
                  setError(null);
                  setEndValue(event.target.value);
                }}
                type="datetime-local"
                value={endValue}
              />
            </label>
          )}
        </div>

        <div className="mt-5 rounded-lg border border-white/10 bg-white/[0.035] p-3">
          <p className="text-xs uppercase tracking-[0.22em] text-moss/75">Preview</p>
          <p className="mt-1 font-mono text-lg text-fog">{preview}</p>
        </div>

        {error && <p className="mt-4 rounded-lg bg-clay/12 p-3 text-sm text-clay">{error}</p>}

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            className="min-h-12 rounded-lg border border-white/10 px-4 font-medium text-fog/70 transition hover:border-white/20"
            onClick={props.onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="min-h-12 rounded-lg bg-mint px-4 font-semibold text-ink shadow-glow transition active:scale-[0.98]"
            type="submit"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
