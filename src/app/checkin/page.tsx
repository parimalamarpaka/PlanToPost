"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loading } from "@/components/Status";
import { getState, newId, setState, useApi, useAppState } from "@/lib/store";
import type { Checkin, CheckinInput, CheckinResult } from "@/lib/types";

const STATUS = {
  ahead: { label: "Ahead of plan", cls: "bg-emerald-100 text-emerald-800" },
  on_track: { label: "On track", cls: "bg-accent-soft text-accent-dark" },
  behind: { label: "A little behind", cls: "bg-amber-100 text-amber-800" },
};

function ResultCard({ c }: { c: Checkin }) {
  const s = STATUS[c.result.status];
  return (
    <div className="card">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-3 py-1 text-sm font-bold ${s.cls}`}>
          {s.label}
        </span>
        <span className="text-sm text-muted">Week {c.week} check-in</span>
      </div>
      <h2 className="mt-3 text-2xl font-extrabold">{c.result.headline}</h2>
      <p className="mt-2">{c.result.message}</p>
      <p className="why">
        <b>Why:</b> {c.result.why}
      </p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-accent-soft p-4">
          <p className="font-extrabold text-accent-dark">Keep doing</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px]">
            {c.result.keepDoing.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-amber-50 p-4">
          <p className="font-extrabold text-amber-800">Changing next week</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px]">
            {c.result.changeNextWeek.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function CheckinPage() {
  const router = useRouter();
  const [state, loaded] = useAppState();
  const api = useApi();
  const week = state.checkins.length + 1;
  const empty = {
    followers: "",
    bestTitle: "",
    bestViews: "",
    worstTitle: "",
    worstViews: "",
  };
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [justDone, setJustDone] = useState<Checkin | null>(null);

  useEffect(() => {
    if (loaded && !state.plan)
      router.replace(state.answers ? "/plan" : "/start");
  }, [loaded, state.plan, state.answers, router]);

  if (!loaded || !state.plan || !state.answers) return null;
  const plan = state.plan;
  const target = plan.roadmap.find((r) => r.week === week)?.followerTarget;
  const weekPosts = (state.weeks[week]?.posts ?? []).map(
    (p) => p.edited ?? p.original,
  );
  const titles = weekPosts.map((p) => p.title);
  const unit =
    state.answers.mainPlatform === "youtube" ? "subscribers" : "followers";

  function fillSample() {
    setF({
      followers: String(target ?? 42),
      bestTitle: titles[0] ?? "My first travel story",
      bestViews: "1200",
      worstTitle:
        titles[titles.length - 1] && titles.length > 1
          ? titles[titles.length - 1]
          : "Packing tips for my trip",
      worstViews: "90",
    });
  }

  const n = (v: string) => Number(v.replace(/[^0-9]/g, "")) || 0;
  const valid =
    f.followers !== "" &&
    f.bestTitle.trim() &&
    f.bestViews !== "" &&
    f.worstTitle.trim() &&
    f.worstViews !== "";

  async function analyze() {
    const s = getState();
    if (!s.answers || !s.plan) return;
    const input: CheckinInput = {
      week,
      followers: n(f.followers),
      bestTitle: f.bestTitle.trim(),
      bestViews: n(f.bestViews),
      worstTitle: f.worstTitle.trim(),
      worstViews: n(f.worstViews),
    };
    setBusy(true);
    setError("");
    try {
      const res = await api<CheckinResult>({
        kind: "checkin",
        answers: s.answers,
        plan: s.plan,
        input,
        lastWeekPosts: weekPosts,
      });
      const { nextWeek, ...result } = res;
      const record: Checkin = {
        ...input,
        result,
        at: new Date().toISOString(),
      };
      setState((st) => ({
        ...st,
        checkins: [...st.checkins, record],
        weeks:
          week < 12
            ? {
                ...st.weeks,
                [week + 1]: {
                  weekSummary: nextWeek.weekSummary,
                  posts: nextWeek.posts.map((p) => ({
                    id: newId(),
                    original: p,
                    regenerateCount: 0,
                  })),
                  source: "checkin",
                  generatedAt: new Date().toISOString(),
                },
              }
            : st.weeks,
      }));
      setJustDone(record);
      setF(empty);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  const field = (
    k: keyof typeof f,
    label: string,
    opts: { numeric?: boolean; list?: boolean; placeholder?: string } = {},
  ) => (
    <label className="block">
      <span className="mb-1 block text-sm font-bold text-muted">{label}</span>
      <input
        className="field"
        inputMode={opts.numeric ? "numeric" : undefined}
        list={opts.list ? "week-titles" : undefined}
        placeholder={opts.placeholder}
        value={f[k]}
        onChange={(e) =>
          setF({
            ...f,
            [k]: opts.numeric
              ? e.target.value.replace(/[^0-9]/g, "")
              : e.target.value,
          })
        }
      />
    </label>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 py-4">
      <div>
        <p className="text-sm font-semibold text-muted">Weekly check-in</p>
        <h1 className="text-3xl font-extrabold md:text-4xl">
          {justDone
            ? `Your week ${justDone.week} results`
            : `How did week ${Math.min(week, 12)} go?`}
        </h1>
        <p className="mt-1 text-muted">
          Each Monday, enter your numbers. Your coach compares them with the
          plan and rewrites next week&apos;s posts around what worked.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {justDone && (
            <>
              <ResultCard c={justDone} />
              {justDone.week < 12 && (
                <div className="card flex flex-col items-center gap-3 bg-accent-soft text-center">
                  <p className="text-lg font-bold">
                    Week {justDone.week + 1} has been rewritten for you.
                  </p>
                  <Link
                    href={`/posts?week=${justDone.week + 1}`}
                    className="btn btn-primary"
                  >
                    See your new week {justDone.week + 1} posts
                  </Link>
                </div>
              )}
            </>
          )}

          {justDone ? null : week > 12 ? (
            <div className="card text-center">
              <p className="text-lg font-bold">
                You&apos;ve finished all 12 weeks. Amazing consistency.
              </p>
            </div>
          ) : busy ? (
            <Loading
              messages={[
                "Comparing with your plan...",
                "Looking at what made your best post work...",
                "Rewriting next week's posts...",
              ]}
            />
          ) : (
            <form
              className="card space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (valid) analyze();
              }}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-bold">
                  Week {week} target: {target?.toLocaleString() ?? "n/a"} {unit}{" "}
                  <span className="font-normal text-muted">(estimate)</span>
                </p>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={fillSample}
                >
                  Try with sample data
                </button>
              </div>
              <datalist id="week-titles">
                {titles.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
              {field("followers", `Your ${unit} now`, {
                numeric: true,
                placeholder: "e.g. 42",
              })}
              <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
                {field("bestTitle", "Best post this week (title)", {
                  list: true,
                })}
                {field("bestViews", "Its views", { numeric: true })}
              </div>
              <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
                {field("worstTitle", "Worst post this week (title)", {
                  list: true,
                })}
                {field("worstViews", "Its views", { numeric: true })}
              </div>
              {error && (
                <div className="rounded-xl bg-amber-50 p-3 text-sm">
                  <b>That didn&apos;t work this time.</b> {error}
                </div>
              )}
              <button
                type="submit"
                className="btn btn-primary w-full sm:w-auto"
                disabled={!valid}
              >
                {error ? "Try again" : "Analyze my week"}
              </button>
            </form>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-20">
          <section className="card">
            <h2 className="text-lg font-extrabold">Your progress</h2>
            <p className="text-sm text-muted">
              Goal: {state.answers.goalNumber.toLocaleString()} {unit} in{" "}
              {state.answers.goalDays} days
            </p>
            <table className="mt-3 w-full text-sm">
              <thead>
                <tr className="text-left text-muted">
                  <th className="py-1 font-semibold">Week</th>
                  <th className="py-1 text-right font-semibold">Target</th>
                  <th className="py-1 text-right font-semibold">You</th>
                </tr>
              </thead>
              <tbody>
                {plan.roadmap.map((r) => {
                  const actual = state.checkins.find(
                    (c) => c.week === r.week,
                  )?.followers;
                  const isNow = r.week === week && !justDone;
                  return (
                    <tr
                      key={r.week}
                      className={`border-t border-line ${isNow ? "bg-accent-soft font-bold" : ""}`}
                    >
                      <td className="py-1.5 pl-1">{r.week}</td>
                      <td className="py-1.5 text-right">
                        {r.followerTarget.toLocaleString()}
                      </td>
                      <td className="py-1.5 pr-1 text-right font-bold text-accent-dark">
                        {actual?.toLocaleString() ?? "–"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-muted">
              Targets are estimates, not platform rules.
            </p>
          </section>

          {state.checkins.filter((c) => c !== justDone && c.at !== justDone?.at)
            .length > 0 && (
            <section>
              <h2 className="mb-3 text-xl font-extrabold">Past check-ins</h2>
              <div className="space-y-4">
                {[...state.checkins]
                  .filter((c) => c.at !== justDone?.at)
                  .reverse()
                  .map((c) => (
                    <details key={c.at} className="card">
                      <summary className="cursor-pointer font-bold">
                        Week {c.week}: {c.followers.toLocaleString()} {unit} ·{" "}
                        {STATUS[c.result.status].label}
                      </summary>
                      <div className="mt-3">
                        <p className="font-semibold">{c.result.headline}</p>
                        <p className="mt-1 text-[15px]">{c.result.message}</p>
                        <p className="mt-2 text-sm text-muted">
                          Best: “{c.bestTitle}” ({c.bestViews.toLocaleString()}{" "}
                          views) · Worst: “{c.worstTitle}” (
                          {c.worstViews.toLocaleString()} views)
                        </p>
                      </div>
                    </details>
                  ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
