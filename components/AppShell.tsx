import Link from "next/link";
import { ReactNode } from "react";

type AppShellProps = {
  active: "timer" | "stats";
  children: ReactNode;
};

export function AppShell({ active, children }: AppShellProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-5 pb-8 pt-5 sm:pt-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-moss/80">APP02</p>
          <h1 className="mt-1 text-2xl font-semibold text-fog">FastingCounter</h1>
        </div>
        <nav className="grid grid-cols-2 rounded-full border border-white/10 bg-white/[0.04] p-1 text-sm text-fog/70">
          <Link
            className={`rounded-full px-3 py-2 transition ${
              active === "timer" ? "bg-mint text-ink" : "hover:text-fog"
            }`}
            href="/"
          >
            Timer
          </Link>
          <Link
            className={`rounded-full px-3 py-2 transition ${
              active === "stats" ? "bg-mint text-ink" : "hover:text-fog"
            }`}
            href="/stats"
          >
            Stats
          </Link>
        </nav>
      </header>
      {children}
    </main>
  );
}
