import { FastingSession, formatDuration, getSessionProgress } from "@/lib/fasting";

type HistoryListProps = {
  history: FastingSession[];
  onEditSession: (session: FastingSession) => void;
};

export function HistoryList({ history, onEditSession }: HistoryListProps) {
  if (history.length === 0) {
    return (
      <section className="rounded-lg border border-dashed border-white/12 bg-white/[0.025] p-5 text-sm text-fog/55">
        Completed fasts will appear here after you end a session.
      </section>
    );
  }

  return (
    <section className="space-y-3">
      {history.slice(0, 6).map((session) => {
        const startedAt = new Date(session.startedAt);
        const endedAt = new Date(session.endedAt);
        const durationMs = endedAt.getTime() - startedAt.getTime();
        const progress = getSessionProgress(session);
        const reachedGoal = progress >= 100;

        return (
          <article className="rounded-lg border border-white/10 bg-white/[0.035] p-4" key={session.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-fog">
                  {new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(startedAt)}
                </p>
                <p className="mt-1 text-xs text-fog/50">
                  {new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(startedAt)} -{" "}
                  {new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(endedAt)}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-lg text-fog">{formatDuration(durationMs)}</p>
                <p className={`mt-1 text-xs ${reachedGoal ? "text-mint" : "text-clay"}`}>
                  {progress}% of {session.goalHours}h
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-mint transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <button
                className="rounded-full border border-white/10 px-3 py-2 text-xs font-medium text-fog/70 transition hover:border-white/20 hover:text-fog"
                onClick={() => onEditSession(session)}
                type="button"
              >
                Edit
              </button>
            </div>
          </article>
        );
      })}
    </section>
  );
}
