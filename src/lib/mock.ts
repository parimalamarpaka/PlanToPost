// Fake AI replies, used only when MOCK_AI=1 (local design testing without an API key).
import { Answers, CheckinResult, Plan, Post, WeekResult } from "./types";

function post(n: number, week: number): Post {
  return {
    title: `Week ${week} story ${n}: The night bus to nowhere`,
    format: n === 1 ? "YouTube long-form, 8-10 min" : "YouTube long-form, 6-8 min",
    pillar: "Trip stories",
    hook: "I almost missed this bus, and it changed the whole trip.",
    script: "0:00 Hook: the missed bus moment\n0:20 Where we were and why it mattered\n2:00 The ride, three surprises\n6:00 What I learned\n7:30 Tease next destination",
    thumbnailText: "I almost missed it",
    caption: "The bus I nearly missed turned out to be the best part of the trip. #travelstories #travelvlog #solotravel",
    cta: "Send this to the friend who's always late for the bus.",
    repurpose: [
      { platform: "YouTube Shorts", note: "Cut the 20-second missed-bus moment, add on-screen text 'I almost missed it'." },
      { platform: "Instagram Reels", note: "Same cut, 30 seconds, end with 'Full story on YouTube'." },
    ],
    why: "Built for click-through (curiosity title) and watch time (story with a payoff at the end).",
  };
}

export function mockPlan(a: Answers): Plan {
  const step = Math.max(1, Math.round((a.goalNumber - a.currentFollowers) / 12));
  return {
    realism: {
      rating: "stretch",
      summary: "This goal is a stretch but possible. Most new channels grow slowly at first, then faster once a few videos find their audience.",
      whatItTakes: ["Two long-form videos a week", "Three Shorts cut from each video", "Strong thumbnails", "Replying to every comment"],
      why: "YouTube rewards click-through and watch time, which improve with practice over many uploads.",
    },
    strategy: { summary: `Use ${a.assets || "your footage"} to tell one story per video, then cut Shorts and Reels from the best moments.`, why: "Shorts bring new viewers; long-form builds watch hours toward YPP." },
    pillars: [
      { name: "Trip stories", description: "One destination, one story.", examplePost: "The night bus to nowhere", why: "Stories hold watch time." },
      { name: "Practical tips", description: "What I wish I knew.", examplePost: "5 mistakes I made in Bali", why: "Tips get saved and shared." },
      { name: "Behind the trip", description: "Costs, planning, packing.", examplePost: "What 10 days really cost", why: "Search brings steady clicks." },
    ],
    cadence: {
      postsPerWeek: 2,
      schedule: [
        { day: "Tue", time: "6:00 PM", format: "Long-form video" },
        { day: "Sat", time: "10:00 AM", format: "Long-form video" },
      ],
      why: "Two a week fits your hours and keeps returning viewers coming back.",
    },
    roadmap: Array.from({ length: 12 }, (_, i) => ({
      week: i + 1,
      theme: `Destination ${i + 1}`,
      outline: `Two stories from destination ${i + 1}, plus Shorts.`,
      followerTarget: a.currentFollowers + step * (i + 1),
      why: "Consistent posting builds returning viewers.",
    })),
    monetization: { summary: "You're 500 subscribers from the fan funding tier. Estimate: around month 3 to 4.", why: "YPP needs 500 subscribers plus 3,000 watch hours." },
  };
}

export function mockWeek(week: number, count: number): WeekResult {
  return { weekSummary: `Week ${week}: tell your first stories and learn what hooks people.`, posts: Array.from({ length: count }, (_, i) => post(i + 1, week)) };
}

export function mockPost(week: number): Post {
  return { ...post(Math.floor(Math.random() * 90) + 10, week), title: `Fresh angle ${Math.floor(Math.random() * 1000)}: the stranger who saved my trip` };
}

export function mockCheckin(week: number, count: number): CheckinResult {
  return {
    status: "on_track",
    headline: "A strong first week",
    message: "42 subscribers in week one is a real start. Your best video shows people want stories, not just scenery.",
    why: "Your best post likely had a curiosity title, which lifts click-through.",
    keepDoing: ["Story-first titles", "Posting on schedule"],
    changeNextWeek: ["Open with the most surprising moment", "Shorter intros"],
    nextWeek: mockWeek(week + 1, count),
  };
}
