import { PLAYBOOK } from "./playbook";
import {
  Answers,
  CheckinInput,
  PLATFORM_LABEL,
  Plan,
  Post,
  REPURPOSE_LABEL,
  STYLE_LABEL,
} from "./types";

export const SYSTEM = `You are PlanToPost, a calm, encouraging growth coach and scriptwriter for new content creators.
You write in plain, friendly English for someone who is new to content creation. Short sentences. No jargon without a quick explanation. No hype, no emojis.

${PLAYBOOK}

OUTPUT FORMAT
Reply with ONE JSON object only. No markdown, no code fences, no text before or after it. Use straight double quotes. Inside strings, use \\n for line breaks.`;

export function describeCreator(a: Answers) {
  const repurpose = a.repurposeTo.length
    ? a.repurposeTo.map((r) => REPURPOSE_LABEL[r]).join(", ")
    : "none";
  const metric = a.mainPlatform === "youtube" ? "subscribers" : "followers";
  return `CREATOR PROFILE
- Goal: ${a.goalNumber.toLocaleString()} ${metric} in ${a.goalDays} days
- Current ${metric}: ${a.currentFollowers.toLocaleString()}
- Main platform: ${PLATFORM_LABEL[a.mainPlatform]}
- Repurpose to: ${repurpose}
- Niche: ${a.niche}
- Ideal viewer: ${a.idealViewer}
- Style: ${STYLE_LABEL[a.style]}
- Hours per week available: ${a.hoursPerWeek}
- Assets they already have: ${a.assets || "none listed"}`;
}

function planBrief(plan: Plan) {
  return `THE CREATOR'S PLAN
Strategy: ${plan.strategy.summary}
Pillars: ${plan.pillars.map((p) => `${p.name} (${p.description})`).join("; ")}
Cadence: ${plan.cadence.postsPerWeek} main posts per week. Schedule: ${plan.cadence.schedule
    .map((s) => `${s.day} ${s.time} ${s.format}`)
    .join("; ")}
Roadmap:
${plan.roadmap.map((r) => `Week ${r.week}: ${r.theme} - ${r.outline} (target ${r.followerTarget})`).join("\n")}`;
}

const POST_SHAPE = `{
  "title": "video title (for YouTube: curiosity + clear payoff, under 60 characters)",
  "format": "e.g. YouTube long-form 8-10 min, or Short 45-60s",
  "pillar": "which content pillar this belongs to",
  "hook": "the exact words for the first 3 seconds",
  "script": "a full script for short-form, or a timestamped beat-by-beat script outline for long-form, using \\n between beats; written for their style and their real assets",
  "thumbnailText": "2-5 words for the thumbnail",
  "caption": "the post caption / description opening, with 3-5 relevant hashtags at the end",
  "cta": "one specific call to action (tie it to a share/save/subscribe reason)",
  "repurpose": [{ "platform": "one of the creator's repurpose platforms", "note": "how to cut this into that format: which moment, length, hook, and on-screen text" }],
  "why": "one sentence: which playbook signal this post is built for"
}`;

export function planPrompt(a: Answers) {
  return `${describeCreator(a)}

Build their 12-week growth plan. Be honest about realism using the playbook: ${a.goalNumber} in ${a.goalDays} days from ${a.currentFollowers} with ${a.hoursPerWeek} hours/week. The posting frequency must fit their hours (be realistic about editing time for long-form). Weekly follower targets are cumulative totals, are ESTIMATES, and should ramp up gradually (slow start, compounding later) so week 12 roughly matches what you rate as achievable. If the goal is longer or shorter than 90 days, still give 12 weeks. Mention progress toward any official monetization threshold that applies to their main platform.

Return this JSON shape:
{
  "realism": { "rating": "realistic" | "stretch" | "very_ambitious", "summary": "2-3 sentences, encouraging and honest", "whatItTakes": ["3-5 concrete things it would take"], "why": "..." },
  "strategy": { "summary": "3-4 sentences on the overall approach, including how the main platform and repurposed platforms work together", "why": "..." },
  "pillars": [ { "name": "short name", "description": "one sentence", "examplePost": "one example title", "why": "..." } ],  // 3 or 4 pillars
  "cadence": { "postsPerWeek": number of MAIN-platform posts per week, "schedule": [ { "day": "Tue", "time": "6:00 PM (viewer's local time)", "format": "e.g. Long-form video, or Short cut from it" } ], "why": "..." },
  "roadmap": [ { "week": 1, "theme": "short theme", "outline": "one line: what gets posted this week", "followerTarget": number, "why": "..." } ],  // exactly 12 weeks
  "monetization": { "summary": "which official thresholds apply, how far they are, and an honest estimate of when (label as estimate)", "why": "..." }
}`;
}

export function weekPrompt(a: Answers, plan: Plan, week: number, extra?: string) {
  const r = plan.roadmap.find((x) => x.week === week);
  return `${describeCreator(a)}

${planBrief(plan)}

Write every main-platform post for WEEK ${week}${r ? ` (theme: ${r.theme}; outline: ${r.outline})` : ""}. That is ${plan.cadence.postsPerWeek} post(s). Use their real assets. Each post must include repurpose notes for each repurpose platform they chose.${extra ? `\n\n${extra}` : ""}

Return this JSON shape:
{
  "weekSummary": "one sentence on what this week is for",
  "posts": [ ${POST_SHAPE} ]
}`;
}

export function regeneratePrompt(a: Answers, plan: Plan, week: number, current: Post, others: Post[]) {
  return `${describeCreator(a)}

${planBrief(plan)}

The creator wants a DIFFERENT version of one post in week ${week}. The current version is:
Title: ${current.title}
Hook: ${current.hook}
Pillar: ${current.pillar}

Other posts this week (don't duplicate them): ${others.map((o) => o.title).join("; ") || "none"}

Write a fresh alternative: same week theme and same format, but a new angle, new title and new hook.

Return this JSON shape:
${POST_SHAPE}`;
}

export function checkinPrompt(a: Answers, plan: Plan, input: CheckinInput, lastWeekPosts: Post[]) {
  const target = plan.roadmap.find((r) => r.week === input.week)?.followerTarget;
  const next = input.week + 1;
  return `${describeCreator(a)}

${planBrief(plan)}

WEEKLY CHECK-IN for week ${input.week}
- Followers now: ${input.followers} (week ${input.week} target was ${target ?? "n/a"}, an estimate)
- Best post: "${input.bestTitle}" with ${input.bestViews} views
- Worst post: "${input.worstTitle}" with ${input.worstViews} views
- Posts planned last week: ${lastWeekPosts.map((p) => p.title).join("; ") || "unknown"}

Compare progress with the target. Be encouraging and honest: early weeks are noisy. Explain WHY the best post likely beat the worst one using playbook signals (hook, title/thumbnail click-through, watch time, shares). Do not claim to know their analytics beyond these numbers; say "likely".
Then rewrite WEEK ${next} posts so they double down on what worked and fix what didn't. ${plan.cadence.postsPerWeek} post(s), with repurpose notes.

Return this JSON shape:
{
  "status": "ahead" | "on_track" | "behind",
  "headline": "short encouraging headline",
  "message": "2-3 sentences, warm and honest",
  "why": "1-2 sentences: why the best post likely won, tied to a playbook signal",
  "keepDoing": ["2-3 items"],
  "changeNextWeek": ["2-3 specific changes"],
  "nextWeek": { "weekSummary": "one sentence", "posts": [ ${POST_SHAPE} ] }
}`;
}

export function photoPrompt(a: Answers, plan: Plan, week: number, current: Post, others: Post[]) {
  return `${describeCreator(a)}

${planBrief(plan)}

The creator uploaded the photo above: a photo or a frame from their own footage. Rewrite this week ${week} post so it is built around what is ACTUALLY in the photo (the place, people, light, mood, small details). Describe only what you can see; if something is unclear, don't invent it. Suggest how to open the video with this shot, and use it for the thumbnail.

The current version of the post:
Title: ${current.title}
Hook: ${current.hook}
Pillar: ${current.pillar}
Format: ${current.format}

Other posts this week (don't duplicate them): ${others.map((o) => o.title).join("; ") || "none"}

Keep the same format and pillar. Write a new title, hook, script, thumbnail text, caption, CTA and repurpose notes that use this photo.

Return this JSON shape:
${POST_SHAPE}`;
}
