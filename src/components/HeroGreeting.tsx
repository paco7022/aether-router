import { ProgressRing } from "./ProgressRing";
import { HeroScene } from "./space/HeroScene";
import { CountUp } from "./space/CountUp";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return "Burning the midnight oil";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function HeroGreeting({
  displayName,
  totalCredits,
  dailyCredits,
  permanentCredits,
  planName,
  usagePctToday,
}: {
  displayName: string;
  totalCredits: number;
  dailyCredits: number;
  permanentCredits: number;
  planName?: string;
  usagePctToday: number;
}) {
  const greeting = getGreeting();
  const firstName = displayName.split(" ")[0] || displayName || "there";

  return (
    <div className="hero-card space-hero mb-8" data-hero-host>
      <div className="hero-card-inner">
        <HeroScene />

        <div className="relative z-10 p-6 sm:p-8 lg:py-10 flex flex-col gap-6 lg:max-w-[52%]">
          <div className="reveal" style={{ ["--reveal-delay" as string]: "0ms" }}>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="mission-chip">
                <span className="live-dot" />
                All systems nominal
              </span>
              {planName && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-medium badge-violet">
                  {planName}
                </span>
              )}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white/95 tracking-tight leading-[1.1]">
              {greeting},{" "}
              <span className="aurora-text aurora-text-flow">{firstName}</span>
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-2 max-w-sm">
              Mission control for every model you route through Aether.
            </p>
          </div>

          <div
            className="reveal flex flex-wrap items-end gap-x-8 gap-y-4"
            style={{ ["--reveal-delay" as string]: "120ms" }}
          >
            <div>
              <p className="text-[10px] text-[var(--text-dim)] uppercase tracking-[0.2em] mb-1">Fuel · total balance</p>
              <p className="font-display text-5xl sm:text-6xl font-bold aurora-text tracking-tight leading-none">
                <CountUp value={totalCredits} />
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-2">
                credits &middot;{" "}
                <span className="text-emerald-400/85">
                  $<CountUp value={totalCredits / 10_000} decimals={2} /> USD
                </span>
              </p>
            </div>

            <div className="flex items-center gap-5 pb-1">
              <ProgressRing progress={usagePctToday} size={92} stroke={6}>
                <div>
                  <p className="text-[8.5px] uppercase tracking-widest text-[var(--text-dim)]">Today</p>
                  <p className="text-base font-bold text-white/90">{Math.round(usagePctToday * 100)}%</p>
                  <p className="text-[8.5px] text-[var(--text-muted)]">burn</p>
                </div>
              </ProgressRing>
              <div className="space-y-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] text-teal-300/90">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_8px_#2dd4bf]" />
                    Daily
                  </div>
                  <p className="text-sm font-semibold text-teal-200 mt-0.5">
                    <CountUp value={dailyCredits} />
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] text-emerald-300/90">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                    Permanent
                  </div>
                  <p className="text-sm font-semibold text-emerald-200 mt-0.5">
                    <CountUp value={permanentCredits} />
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
