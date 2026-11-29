"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Monetization from "@/components/Monetization";
import { ErrorBox, Loading, Why } from "@/components/Status";
import { resetAll, setState, useApi, useAppState } from "@/lib/store";
import type { Plan } from "@/lib/types";
import { PLATFORM_LABEL } from "@/lib/types";

const RATING = {
  realistic: { label: "Realistic", cls: "bg-emerald-100 text-emerald-800" },
  stretch: { label: "Stretch goal", cls: "bg-amber-100 text-amber-800" },
  very_ambitious: { label: "Very ambitious", cls: "bg-rose-100 text-rose-800" },
};

export default function PlanPage() {
  const router = useRouter();
  const [state, loaded] = useAppState();
  const api = useApi();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const started = useRef(false);

  const generate = useCallback(async () => {
    if (!state.answers) return;
    setLoading(true);
    setError("");
    try {
      const plan = await api<Plan>({ kind: "plan", answers: state.answers });
      setState((s) => ({ ...s, plan, planCreatedAt: new Date().toISOString(), weeks: {}, checkins: [] }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [api, state.answers]);

  useEffect(() => {
    if (!loaded) return;
    if (!state.answers) {
      router.replace("/start");
      return;
    }
    if (!state.plan && !started.current) {
      started.current = true;
      generate();
    }
  }, [loaded, state.answers, state.plan, generate, router]);

  if (!loaded || !state.answers) return null;
  const a = state.answers;

  if (!state.plan) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        {error ? (
          <ErrorBox message={error} onRetry={generate} />
        ) : (
          <Loading
            messages={[
              "Reading your answers...",
              "Checking your goal against the platform playbook...",
              "Choosing your content pillars...",
              "Mapping out your 12 weeks...",
              "Almost there. Writing the why behind each step...",
            ]}
          />
        )}
        {loading && <p className="mt-4 text-center text-sm text-muted">Building your plan with AI.</p>}
      </div>
    );
  }

  const p = state.plan;
  const unit = a.mainPlatform === "youtube" ? "subscribers" : "followers";
  const latest = state.checkins.at(-1)?.followers ?? a.currentFollowers;
  const maxTarget = Math.max(a.goalNumber, ...p.roadmap.map((r) => r.followerTarget));
  const r = RATING[p.realism.rating];

  return (
    <div className="space-y-6 py-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold text-muted">Your plan</p>
          <h1 className="text-3xl font-extrabold md:text-4xl">
            {a.goalNumber.toLocaleString()} {unit} in {a.goalDays} days
          </h1>
          <p className="text-muted">
            {PLATFORM_LABEL[a.mainPlatform]} · {a.niche}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/start" className="btn btn-ghost btn-sm">
            Edit answers
          </Link>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              if (confirm("Start over? This clears your plan, posts and check-ins in this browser.")) {
                resetAll();
                router.push("/start");
              }
            }}
          >
            Start over
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card lg:col-span-2">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-extrabold">Is this goal realistic?</h2>
            <span className={`rounded-full px-3 py-1 text-sm font-bold ${r.cls}`}>{r.label}</span>
          </div>
          <p className="mt-3">{p.realism.summary}</p>
          <p className="mt-4 font-bold">What it would take</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {p.realism.whatItTakes.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <Why>{p.realism.why}</Why>
        </section>

        <section className="card">
          <h2 className="text-xl font-extrabold">Monetization progress</h2>
          <p className="mb-4 mt-1 text-sm text-muted">
            You have {latest.toLocaleString()} {unit} today.
          </p>
          <Monetization platform={a.mainPlatform} current={latest} />
          <p className="mt-4 text-[15px]">{p.monetization.summary}</p>
          <Why>{p.monetization.why}</Why>
        </section>
      </div>

      <section className="card">
        <h2 className="text-xl font-extrabold">Your strategy</h2>
        <p className="mt-2">{p.strategy.summary}</p>
        <Why>{p.strategy.why}</Why>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-extrabold">Content pillars</h2>
        <div className={`grid gap-4 sm:grid-cols-2 ${p.pillars.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
          {p.pillars.map((x) => (
            <div key={x.name} className="card">
              <h3 className="font-extrabold text-accent-dark">{x.name}</h3>
              <p className="mt-1 text-[15px]">{x.description}</p>
              <p className="mt-2 text-sm text-muted">
                Example: <i>{x.examplePost}</i>
              </p>
              <Why>{x.why}</Why>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="text-xl font-extrabold">When to post</h2>
        <p className="mt-1 text-muted">
          {p.cadence.postsPerWeek} main post{p.cadence.postsPerWeek > 1 ? "s" : ""} a week, plus repurposed cuts.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {p.cadence.schedule.map((s, i) => (
            <div key={i} className="rounded-2xl bg-accent-soft px-4 py-3">
              <p className="font-extrabold text-accent-dark">
                {s.day} · {s.time}
              </p>
              <p className="text-sm">{s.format}</p>
            </div>
          ))}
        </div>
        <Why>{p.cadence.why}</Why>
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-xl font-extrabold">Your 12-week roadmap</h2>
          <p className="text-sm text-muted">Weekly targets are estimates, not platform rules.</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {p.roadmap.map((w) => {
            const actual = state.checkins.find((c) => c.week === w.week)?.followers;
            return (
              <div key={w.week} className="card !p-4 md:!p-5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-extrabold">
                    Week {w.week}: <span className="text-accent-dark">{w.theme}</span>
                  </p>
                </div>
                <p className="mt-1 text-[15px]">{w.outline}</p>
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${(w.followerTarget / maxTarget) * 100}%` }} />
                  </div>
                  <span className="text-sm font-bold">{w.followerTarget.toLocaleString()}</span>
                </div>
                {actual !== undefined && (
                  <p className="mt-1 text-sm font-semibold text-accent-dark">You reported {actual.toLocaleString()}</p>
                )}
                <Why>{w.why}</Why>
              </div>
            );
          })}
        </div>
      </section>

      <div className="card flex flex-col items-center gap-3 bg-accent-soft text-center">
        <p className="text-lg font-bold">Your first two weeks of posts are ready to write.</p>
        <Link href="/posts" className="btn btn-primary">
          See this week&apos;s posts
        </Link>
      </div>
    </div>
  );
}
