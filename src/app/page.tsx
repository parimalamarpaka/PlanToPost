"use client";
import Link from "next/link";
import { useAppState } from "@/lib/store";

const STEPS = [
  { n: "1", title: "Tell us your goal", text: "Eight quick questions about you, your niche and your time." },
  { n: "2", title: "Get your 12-week plan", text: "An honest realism check, content pillars and weekly targets, each with a why." },
  { n: "3", title: "Get every post written", text: "Hooks, scripts, thumbnail text, captions and repurposing notes." },
  { n: "4", title: "Check in each week", text: "Enter your numbers and your next week gets rewritten around what worked." },
];

export default function Home() {
  const [state, loaded] = useAppState();
  return (
    <div className="mx-auto max-w-4xl">
      <section className="py-10 text-center md:py-20">
        <p className="chip mb-5">For new creators on YouTube, Instagram and Facebook</p>
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
          Stop guessing.
          <br />
          <span className="text-accent">Start posting with a plan.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted md:text-xl">
          Your growth plan and every post in it, written for you. Tell PlanToPost your goal, and it builds a 12-week
          plan from what the platforms say they reward, then writes each post and coaches you week by week.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/start" className="btn btn-primary w-full text-lg sm:w-auto">
            Build my plan
          </Link>
          {loaded && state.plan && (
            <Link href="/plan" className="btn btn-ghost w-full sm:w-auto">
              Open my saved plan
            </Link>
          )}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s) => (
          <div key={s.n} className="card">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft font-extrabold text-accent-dark">
              {s.n}
            </div>
            <h2 className="font-bold">{s.title}</h2>
            <p className="mt-1 text-[15px] text-muted">{s.text}</p>
          </div>
        ))}
      </section>

      <p className="mt-10 text-center text-sm text-muted">
        No sign-up. Your plan is saved in this browser only. We never promise virality, only a plan you can follow.
      </p>
    </div>
  );
}
