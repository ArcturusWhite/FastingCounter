import { FastingSession, formatDuration, getSessionHours } from "@/lib/fasting";

type HistoryListProps = {
  history: FastingSession[];
};

export function HistoryList({ history }: HistoryListProps) {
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
        const reachedGoal = getSessionHours(session) >= session.goalHours;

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
                  {reachedGoal ? "Goal met" : `${session.goalHours}h goal`}
                </p>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
