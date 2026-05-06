type ProgressRingProps = {
  progress: number;
  elapsedLabel: string;
  goalLabel: string;
  isActive: boolean;
};

export function ProgressRing({ progress, elapsedLabel, goalLabel, isActive }: ProgressRingProps) {
  const radius = 116;
  const circumference = 2 * Math.PI * radius;
  const clampedProgress = Math.min(Math.max(progress, 0), 1);
  const dashOffset = circumference * (1 - clampedProgress);

  return (
    <section className="relative mx-auto grid aspect-square w-full max-w-[21rem] place-items-center">
      <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 280 280" role="img" aria-label="Fast progress">
        <circle cx="140" cy="140" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="18" />
        <circle
          cx="140"
          cy="140"
          r={radius}
          fill="none"
          stroke="url(#progressGradient)"
          strokeLinecap="round"
          strokeWidth="18"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-700"
        />
        <defs>
          <linearGradient id="progressGradient" x1="0" x2="1" y1="0" y2="1">
            <stop stopColor="#bfe6be" />
            <stop offset="0.58" stopColor="#9bbc7d" />
            <stop offset="1" stopColor="#d4946f" />
          </linearGradient>
        </defs>
      </svg>
      <div className="relative text-center">
        <p className="text-sm text-fog/55">{isActive ? "Elapsed" : "Ready for"}</p>
        <p className="mt-2 font-mono text-5xl font-semibold text-fog sm:text-6xl">{elapsedLabel}</p>
        <p className="mt-3 text-sm text-fog/60">Goal {goalLabel}</p>
      </div>
    </section>
  );
}
