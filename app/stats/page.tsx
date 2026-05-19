"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AppShell } from "@/components/AppShell";
import {
  getAverageHours,
  getBestHours,
  getChartData,
  getCompletionRate,
  getCurrentStreak,
  getLongestStreak
} from "@/lib/fasting";
import { useFastingState } from "@/lib/useFastingState";

export default function StatsPage() {
  const fasting = useFastingState();
  const chartData = getChartData(fasting.history);
  const totalHours = fasting.history.reduce((sum, session) => {
    return sum + (new Date(session.endedAt).getTime() - new Date(session.startedAt).getTime()) / 3600000;
  }, 0);

  const stats = [
    { label: "Total", value: `${totalHours.toFixed(1)}h` },
    { label: "Average", value: `${getAverageHours(fasting.history).toFixed(1)}h` },
    { label: "Best", value: `${getBestHours(fasting.history).toFixed(1)}h` },
    { label: "Goal rate", value: `${getCompletionRate(fasting.history)}%` },
    { label: "Current streak", value: getCurrentStreak(fasting.history).toString() },
    { label: "Best streak", value: getLongestStreak(fasting.history).toString() }
  ];

  return (
    <AppShell active="stats">
      <div className="flex flex-1 flex-col gap-6">
        <section>
          <h2 className="text-xl font-semibold text-fog">Fasting hours</h2>
          <p className="mt-1 text-sm text-fog/55">Last 14 completed sessions</p>
        </section>

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {stats.map((stat) => (
            <div className="rounded-lg border border-white/10 bg-white/[0.035] p-4" key={stat.label}>
              <p className="text-xs text-fog/50">{stat.label}</p>
              <p className="mt-2 font-mono text-2xl text-fog">{stat.value}</p>
            </div>
          ))}
        </section>

        <section className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
          <div className="h-72 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer height="100%" width="100%">
                <LineChart data={chartData} margin={{ bottom: 8, left: -18, right: 8, top: 16 }}>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                  <XAxis axisLine={false} dataKey="date" minTickGap={12} tick={{ fill: "#cdd8cf", fontSize: 12 }} tickLine={false} />
                  <YAxis
                    axisLine={false}
                    tick={{ fill: "#cdd8cf", fontSize: 12 }}
                    tickFormatter={(value) => `${value}h`}
                    tickLine={false}
                    width={46}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#10130f",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: 8,
                      color: "#f3f7f1"
                    }}
                    cursor={{ stroke: "rgba(191,230,190,0.28)" }}
                    labelStyle={{ color: "#bfe6be" }}
                  />
                  <Line
                    dataKey="goal"
                    dot={false}
                    name="Goal"
                    stroke="#d4946f"
                    strokeDasharray="5 5"
                    strokeWidth={2}
                    type="monotone"
                  />
                  <Line
                    activeDot={{ fill: "#bfe6be", r: 5, stroke: "#070807", strokeWidth: 2 }}
                    dataKey="hours"
                    dot={{ fill: "#bfe6be", r: 3, strokeWidth: 0 }}
                    name="Hours"
                    stroke="#bfe6be"
                    strokeLinecap="round"
                    strokeWidth={3}
                    type="monotone"
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="grid h-full place-items-center text-center text-sm text-fog/55">
                End a fast to build your hours chart.
              </div>
            )}
          </div>
        </section>

        <button
          className="rounded-lg border border-white/10 bg-white/[0.035] px-5 py-4 text-sm font-medium text-fog/75 transition hover:border-white/20 disabled:opacity-45"
          disabled={fasting.history.length === 0}
          onClick={fasting.clearHistory}
          type="button"
        >
          Clear History
        </button>
      </div>
    </AppShell>
  );
}
