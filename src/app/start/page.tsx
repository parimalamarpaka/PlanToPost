"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getState, setState } from "@/lib/store";
import {
  Answers,
  Platform,
  PLATFORM_LABEL,
  REPURPOSE_LABEL,
  RepurposeTarget,
  Style,
  STYLE_LABEL,
} from "@/lib/types";

const DEFAULTS: Answers = {
  goalNumber: 1000,
  goalDays: 90,
  currentFollowers: 0,
  mainPlatform: "youtube",
  repurposeTo: ["youtube_shorts", "instagram_reels", "facebook_reels"],
  niche: "",
  idealViewer: "",
  style: "voice_over",
  hoursPerWeek: 8,
  assets: "",
};

const TOTAL = 8;

function Option({
  selected,
  onClick,
  title,
  sub,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  sub?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`w-full rounded-2xl border-2 px-4 py-3.5 text-left transition ${
        selected
          ? "border-accent bg-accent-soft"
          : "border-line bg-white hover:border-accent/50"
      }`}
    >
      <span className="block font-bold">{title}</span>
      {sub && <span className="block text-sm text-muted">{sub}</span>}
    </button>
  );
}

export default function Wizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>(DEFAULTS);

  useEffect(() => {
    const saved = getState().answers;
    if (saved) setA(saved);
  }, []);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) =>
    setA((x) => ({ ...x, [k]: v }));

  const canNext = [
    a.goalNumber > 0 && a.goalDays > 0,
    a.currentFollowers >= 0,
    !!a.mainPlatform,
    a.niche.trim().length > 1,
    a.idealViewer.trim().length > 1,
    !!a.style,
    a.hoursPerWeek > 0,
    true,
  ][step];

  function finish() {
    setState((s) => ({
      ...s,
      answers: a,
      plan: undefined,
      planCreatedAt: undefined,
      weeks: {},
      checkins: [],
    }));
    router.push("/plan");
  }

  const repurposeOptions = (
    Object.keys(REPURPOSE_LABEL) as RepurposeTarget[]
  ).filter(
    (r) =>
      !(a.mainPlatform === "instagram" && r === "instagram_reels") &&
      !(a.mainPlatform === "facebook" && r === "facebook_reels"),
  );

  const num = (v: string) => Math.max(0, Number(v.replace(/[^0-9]/g, "")) || 0);

  const screens = [
    {
      q: "What's your goal?",
      hint: "Pick a number and a time frame. 1,000 in 90 days is a common first goal.",
      body: (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-muted">
              Followers or subscribers
            </span>
            <input
              className="field"
              inputMode="numeric"
              value={a.goalNumber || ""}
              onChange={(e) => set("goalNumber", num(e.target.value))}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-muted">
              In how many days
            </span>
            <input
              className="field"
              inputMode="numeric"
              value={a.goalDays || ""}
              onChange={(e) => set("goalDays", num(e.target.value))}
            />
          </label>
        </div>
      ),
    },
    {
      q: "How many followers or subscribers do you have now?",
      hint: "Starting from zero is completely fine.",
      body: (
        <input
          className="field"
          inputMode="numeric"
          value={String(a.currentFollowers)}
          onChange={(e) => set("currentFollowers", num(e.target.value))}
        />
      ),
    },
    {
      q: "Where will you post?",
      hint: "Your main platform gets the full posts. The others get repurposing notes for each post.",
      body: (
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-sm font-semibold text-muted">
              Main platform
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {(Object.keys(PLATFORM_LABEL) as Platform[]).map((p) => (
                <Option
                  key={p}
                  selected={a.mainPlatform === p}
                  title={PLATFORM_LABEL[p]}
                  onClick={() =>
                    setA((x) => ({
                      ...x,
                      mainPlatform: p,
                      repurposeTo: x.repurposeTo.filter(
                        (r) =>
                          !(p === "instagram" && r === "instagram_reels") &&
                          !(p === "facebook" && r === "facebook_reels"),
                      ),
                    }))
                  }
                />
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-muted">
              Also repurpose to (pick any)
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {repurposeOptions.map((r) => (
                <Option
                  key={r}
                  selected={a.repurposeTo.includes(r)}
                  title={REPURPOSE_LABEL[r]}
                  onClick={() =>
                    set(
                      "repurposeTo",
                      a.repurposeTo.includes(r)
                        ? a.repurposeTo.filter((x) => x !== r)
                        : [...a.repurposeTo, r],
                    )
                  }
                />
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      q: "What's your niche?",
      hint: "What your channel is about, in your own words.",
      body: (
        <input
          className="field"
          placeholder="e.g. Travel stories from my trips"
          value={a.niche}
          onChange={(e) => set("niche", e.target.value)}
        />
      ),
    },
    {
      q: "Who is your ideal viewer?",
      hint: "Picture one person. Who are they and what do they want?",
      body: (
        <textarea
          className="field min-h-28"
          placeholder="e.g. People in their 20s-40s who dream of travelling and want real stories, not just pretty shots"
          value={a.idealViewer}
          onChange={(e) => set("idealViewer", e.target.value)}
        />
      ),
    },
    {
      q: "What's your style?",
      hint: "How you'll show up in your videos.",
      body: (
        <div className="grid gap-2 sm:grid-cols-3">
          <Option
            selected={a.style === "on_camera"}
            onClick={() => set("style", "on_camera" as Style)}
            title={STYLE_LABEL.on_camera}
            sub="You talk to the camera"
          />
          <Option
            selected={a.style === "voice_over"}
            onClick={() => set("style", "voice_over" as Style)}
            title={STYLE_LABEL.voice_over}
            sub="Your voice over footage"
          />
          <Option
            selected={a.style === "faceless"}
            onClick={() => set("style", "faceless" as Style)}
            title={STYLE_LABEL.faceless}
            sub="Text, music, no voice"
          />
        </div>
      ),
    },
    {
      q: "How many hours a week can you spend?",
      hint: "Include filming, editing and posting. Be honest; the plan will fit it.",
      body: (
        <div>
          <input
            type="range"
            min={1}
            max={40}
            value={a.hoursPerWeek}
            onChange={(e) => set("hoursPerWeek", Number(e.target.value))}
            className="w-full accent-[#0f766e]"
          />
          <p className="mt-2 text-center text-3xl font-extrabold text-accent">
            {a.hoursPerWeek} hours
          </p>
        </div>
      ),
    },
    {
      q: "What do you already have?",
      hint: "Footage, photos, gear, skills. Anything the plan can use.",
      body: (
        <textarea
          className="field min-h-28"
          placeholder="e.g. Footage from 10 trips, a phone and a basic mic"
          value={a.assets}
          onChange={(e) => set("assets", e.target.value)}
        />
      ),
    },
  ];

  const s = screens[step];
  const SHORT = [
    "Goal",
    "Current followers",
    "Platforms",
    "Niche",
    "Ideal viewer",
    "Style",
    "Hours per week",
    "Assets",
  ];
  const answerOf = (i: number) =>
    [
      `${a.goalNumber.toLocaleString()} in ${a.goalDays} days`,
      a.currentFollowers.toLocaleString(),
      PLATFORM_LABEL[a.mainPlatform],
      a.niche,
      a.idealViewer,
      STYLE_LABEL[a.style],
      `${a.hoursPerWeek} hours`,
      a.assets,
    ][i];
  return (
    <div className="mx-auto grid max-w-5xl gap-8 py-6 md:py-12 lg:grid-cols-[300px_1fr]">
      <aside className="hidden lg:block">
        <p className="text-sm font-semibold text-muted">Build my plan</p>
        <h2 className="mb-4 text-2xl font-extrabold">8 quick questions</h2>
        <ol className="space-y-1">
          {SHORT.map((label, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <li key={label}>
                <button
                  type="button"
                  disabled={i > step}
                  onClick={() => setStep(i)}
                  className={`flex w-full items-start gap-3 rounded-xl px-3 py-2 text-left ${
                    active
                      ? "bg-accent-soft"
                      : done
                        ? "hover:bg-white"
                        : "opacity-50"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                      done
                        ? "bg-accent text-white"
                        : active
                          ? "border-2 border-accent text-accent-dark"
                          : "border-2 border-line text-muted"
                    }`}
                  >
                    {done ? "✓" : i + 1}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={`block font-bold ${active ? "text-accent-dark" : ""}`}
                    >
                      {label}
                    </span>
                    {done && (
                      <span className="block truncate text-sm text-muted">
                        {answerOf(i)}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </aside>
      <div>
        <div className="mb-6">
          <div className="mb-2 flex justify-between text-sm font-semibold text-muted">
            <span>
              Question {step + 1} of {TOTAL}
            </span>
            <span>{Math.round(((step + 1) / TOTAL) * 100)}%</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${((step + 1) / TOTAL) * 100}%` }}
            />
          </div>
        </div>

        <form
          className="card"
          onSubmit={(e) => {
            e.preventDefault();
            if (!canNext) return;
            if (step < TOTAL - 1) setStep(step + 1);
            else finish();
          }}
        >
          <h1 className="text-2xl font-extrabold md:text-3xl lg:text-4xl">
            {s.q}
          </h1>
          <p className="mb-5 mt-1 text-muted">{s.hint}</p>
          {s.body}
          <div className="mt-8 flex items-center justify-between gap-3">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() =>
                step === 0 ? router.push("/") : setStep(step - 1)
              }
            >
              Back
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!canNext}
            >
              {step < TOTAL - 1 ? "Next" : "Build my plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
