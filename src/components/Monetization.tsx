import { THRESHOLDS } from "@/lib/playbook";
import type { Platform } from "@/lib/types";

export default function Monetization({ platform, current }: { platform: Platform; current: number }) {
  const list = THRESHOLDS.filter((t) => t.platform === platform);
  if (!list.length) {
    return (
      <p className="text-[15px] text-muted">
        Instagram doesn&apos;t publish one follower number for monetization. Each tool (subscriptions, gifts, bonuses)
        shows its own eligibility in your professional dashboard. Your plan tracks your follower goal instead.
      </p>
    );
  }
  const unit = platform === "youtube" ? "subscribers" : "followers";
  return (
    <div className="space-y-4">
      {list.map((t) => {
        const pct = Math.min(100, (current / t.followers) * 100);
        const left = Math.max(0, t.followers - current);
        return (
          <div key={t.label}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <p className="font-bold">{t.label}</p>
              <p className="text-sm font-semibold text-accent-dark">
                {left === 0 ? `${unit[0].toUpperCase() + unit.slice(1)} goal reached` : `${left.toLocaleString()} ${unit} to go`}
              </p>
            </div>
            <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-line" aria-label={`${Math.round(pct)}% of ${t.followers.toLocaleString()}`}>
              <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(pct, 1.5)}%` }} />
            </div>
            <p className="mt-1 text-sm text-muted">
              Needs {t.followers.toLocaleString()} {unit}, {t.extra}.
            </p>
          </div>
        );
      })}
      <p className="text-xs text-muted">Official thresholds, checked 29 Nov 2026. Sources in the PlanToPost playbook.</p>
    </div>
  );
}
