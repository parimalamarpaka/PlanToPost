"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import PostCard from "@/components/PostCard";
import { ErrorBox, Loading } from "@/components/Status";
import { getState, newId, setState, useApi, useAppState } from "@/lib/store";
import { preparePhoto } from "@/lib/image";
import type { Post, WeekResult } from "@/lib/types";

const AUTO_WEEKS = [1, 2];

function PostsInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [state, loaded] = useAppState();
  const api = useApi();
  const currentWeek = Math.min(12, state.checkins.length + 1);
  const week = Number(params.get("week")) || currentWeek;
  const [pending, setPending] = useState<Record<number, boolean>>({});
  const [errors, setErrors] = useState<Record<number, string>>({});
  const auto = useRef(false);

  const generateWeek = useCallback(
    async (w: number) => {
      const s = getState();
      if (!s.answers || !s.plan) return;
      setPending((p) => ({ ...p, [w]: true }));
      setErrors((e) => ({ ...e, [w]: "" }));
      try {
        const res = await api<WeekResult>({ kind: "week", answers: s.answers, plan: s.plan, week: w });
        setState((st) => ({
          ...st,
          weeks: {
            ...st.weeks,
            [w]: {
              weekSummary: res.weekSummary,
              posts: res.posts.map((p) => ({ id: newId(), original: p, regenerateCount: 0 })),
              source: "plan",
              generatedAt: new Date().toISOString(),
            },
          },
        }));
      } catch (e) {
        setErrors((er) => ({ ...er, [w]: e instanceof Error ? e.message : "Something went wrong" }));
      } finally {
        setPending((p) => ({ ...p, [w]: false }));
      }
    },
    [api],
  );

  useEffect(() => {
    if (!loaded) return;
    if (!state.plan) {
      router.replace(state.answers ? "/plan" : "/start");
      return;
    }
    if (!auto.current) {
      auto.current = true;
      AUTO_WEEKS.filter((w) => !getState().weeks[w]).forEach((w) => generateWeek(w));
    }
  }, [loaded, state.plan, state.answers, generateWeek, router]);

  if (!loaded || !state.plan) return null;
  const plan = state.plan;
  const road = plan.roadmap.find((r) => r.week === week);
  const entry = state.weeks[week];

  function updatePost(id: string, fn: (p: NonNullable<typeof entry>["posts"][number]) => typeof p) {
    setState((s) => {
      const wk = s.weeks[week];
      if (!wk) return s;
      return { ...s, weeks: { ...s.weeks, [week]: { ...wk, posts: wk.posts.map((p) => (p.id === id ? fn(p) : p)) } } };
    });
  }

  async function writeFromPhoto(id: string, file: File) {
    const s = getState();
    const wk = s.weeks[week];
    const target = wk?.posts.find((p) => p.id === id);
    if (!s.answers || !s.plan || !wk || !target) return;
    const photo = await preparePhoto(file);
    const current = target.edited ?? target.original;
    const others = wk.posts.filter((p) => p.id !== id).map((p) => p.edited ?? p.original);
    const fresh = await api<Post>({
      kind: "photo",
      answers: s.answers,
      plan: s.plan,
      week,
      current,
      others,
      image: { mediaType: photo.mediaType, data: photo.data },
    });
    updatePost(id, (p) => ({
      ...p,
      original: fresh,
      edited: undefined,
      photo: photo.preview,
      regenerateCount: p.regenerateCount + 1,
    }));
  }

  async function regenerate(id: string) {
    const s = getState();
    const wk = s.weeks[week];
    const target = wk?.posts.find((p) => p.id === id);
    if (!s.answers || !s.plan || !wk || !target) return;
    const current = target.edited ?? target.original;
    const others = wk.posts.filter((p) => p.id !== id).map((p) => p.edited ?? p.original);
    const fresh = await api<Post>({ kind: "post", answers: s.answers, plan: s.plan, week, current, others });
    updatePost(id, (p) => ({ ...p, original: fresh, edited: undefined, regenerateCount: p.regenerateCount + 1 }));
  }

  return (
    <div className="py-4">
      <div className="mb-4">
        <p className="text-sm font-semibold text-muted">Your posts</p>
        <h1 className="text-3xl font-extrabold md:text-4xl">
          Week {week}
          {road && <span className="text-accent-dark">: {road.theme}</span>}
        </h1>
        {week === currentWeek && <p className="chip mt-2">This week</p>}
      </div>

      <div className="-mx-4 mb-6 overflow-x-auto px-4 md:mx-0 md:px-0">
        <div className="flex gap-2 pb-1">
          {plan.roadmap.map((r) => {
            const has = !!state.weeks[r.week];
            const active = r.week === week;
            return (
              <Link
                key={r.week}
                href={`/posts?week=${r.week}`}
                scroll={false}
                className={`flex min-w-[64px] flex-col items-center rounded-2xl border-2 px-3 py-1.5 text-sm font-bold ${
                  active ? "border-accent bg-accent text-white" : has ? "border-accent/40 bg-white text-accent-dark" : "border-line bg-white text-muted"
                }`}
              >
                Wk {r.week}
                <span className={`text-[11px] font-semibold ${active ? "text-white/85" : ""}`}>
                  {has ? (state.weeks[r.week].source === "checkin" ? "Updated" : "Written") : "Outline"}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {entry ? (
        <>
          <div className="card mb-5 bg-accent-soft !py-4">
            <p className="font-semibold">{entry.weekSummary}</p>
            {entry.source === "checkin" && (
              <p className="mt-1 text-sm text-accent-dark">Rewritten after your week {week - 1} check-in.</p>
            )}
          </div>
          <div className="space-y-6">
            {entry.posts.map((p, i) => (
              <PostCard
                key={p.id + p.regenerateCount}
                entry={p}
                index={i}
                onRegenerate={() => regenerate(p.id)}
                onSave={(edited) => updatePost(p.id, (x) => ({ ...x, edited }))}
                onReset={() => updatePost(p.id, (x) => ({ ...x, edited: undefined }))}
                onPhoto={(file) => writeFromPhoto(p.id, file)}
              />
            ))}
          </div>
          {week === currentWeek && (
            <div className="card mt-6 flex flex-col items-center gap-3 text-center">
              <p className="font-bold">Posted this week&apos;s videos?</p>
              <Link href="/checkin" className="btn btn-primary">
                Do your weekly check-in
              </Link>
            </div>
          )}
        </>
      ) : pending[week] ? (
        <Loading messages={["Writing your hooks...", "Drafting scripts from your footage...", "Writing thumbnails and captions...", "Adding repurposing notes..."]} />
      ) : errors[week] ? (
        <ErrorBox message={errors[week]} onRetry={() => generateWeek(week)} />
      ) : (
        <div className="card text-center">
          <p className="text-sm font-semibold text-muted">Outline</p>
          <p className="mt-1 text-lg">{road?.outline}</p>
          <p className="mt-1 text-sm text-muted">Target by end of week: {road?.followerTarget.toLocaleString()} (estimate)</p>
          <button className="btn btn-primary mt-5" onClick={() => generateWeek(week)}>
            Generate this week
          </button>
        </div>
      )}
    </div>
  );
}

export default function PostsPage() {
  return (
    <Suspense>
      <PostsInner />
    </Suspense>
  );
}
