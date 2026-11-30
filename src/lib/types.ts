import { z } from "zod";

export type Platform = "youtube" | "instagram" | "facebook";
export type RepurposeTarget = "youtube_shorts" | "instagram_reels" | "facebook_reels";
export type Style = "on_camera" | "voice_over" | "faceless";

export const PLATFORM_LABEL: Record<Platform, string> = {
  youtube: "YouTube (long-form)",
  instagram: "Instagram Reels",
  facebook: "Facebook Reels",
};

export const REPURPOSE_LABEL: Record<RepurposeTarget, string> = {
  youtube_shorts: "YouTube Shorts",
  instagram_reels: "Instagram Reels",
  facebook_reels: "Facebook Reels",
};

export const STYLE_LABEL: Record<Style, string> = {
  on_camera: "On camera",
  voice_over: "Voice-over",
  faceless: "Faceless",
};

export type Answers = {
  goalNumber: number;
  goalDays: number;
  currentFollowers: number;
  mainPlatform: Platform;
  repurposeTo: RepurposeTarget[];
  niche: string;
  idealViewer: string;
  style: Style;
  hoursPerWeek: number;
  assets: string;
};

const why = z.string().min(1);

export const PlanSchema = z.object({
  realism: z.object({
    rating: z.enum(["realistic", "stretch", "very_ambitious"]),
    summary: z.string(),
    whatItTakes: z.array(z.string()).min(1),
    why,
  }),
  strategy: z.object({ summary: z.string(), why }),
  pillars: z
    .array(z.object({ name: z.string(), description: z.string(), examplePost: z.string(), why }))
    .min(3)
    .max(4),
  cadence: z.object({
    postsPerWeek: z.number().int().min(1).max(7),
    schedule: z.array(z.object({ day: z.string(), time: z.string(), format: z.string() })).min(1),
    why,
  }),
  roadmap: z
    .array(
      z.object({
        week: z.number().int(),
        theme: z.string(),
        outline: z.string(),
        followerTarget: z.number(),
        why,
      }),
    )
    .length(12),
  monetization: z.object({ summary: z.string(), why }),
});
export type Plan = z.infer<typeof PlanSchema>;

export const PostSchema = z.object({
  title: z.string(),
  format: z.string(),
  pillar: z.string(),
  hook: z.string(),
  script: z.string(),
  thumbnailText: z.string(),
  caption: z.string(),
  cta: z.string(),
  repurpose: z.array(z.object({ platform: z.string(), note: z.string() })),
  why,
});
export type Post = z.infer<typeof PostSchema>;

export const WeekSchema = z.object({
  weekSummary: z.string(),
  posts: z.array(PostSchema).min(1).max(7),
});
export type WeekResult = z.infer<typeof WeekSchema>;

export const CheckinResultSchema = z.object({
  status: z.enum(["ahead", "on_track", "behind"]),
  headline: z.string(),
  message: z.string(),
  why: z.string(),
  keepDoing: z.array(z.string()),
  changeNextWeek: z.array(z.string()),
  nextWeek: WeekSchema,
});
export type CheckinResult = z.infer<typeof CheckinResultSchema>;

export type PostEntry = {
  id: string;
  original: Post;
  edited?: Post;
  regenerateCount: number;
  photo?: string; // small JPEG data URL of the photo this post was written from
};

export type WeekEntry = {
  weekSummary: string;
  posts: PostEntry[];
  source: "plan" | "checkin";
  generatedAt: string;
};

export type CheckinInput = {
  week: number;
  followers: number;
  bestTitle: string;
  bestViews: number;
  worstTitle: string;
  worstViews: number;
};

export type Checkin = CheckinInput & {
  result: Omit<CheckinResult, "nextWeek">;
  at: string;
};

export type AppState = {
  answers?: Answers;
  plan?: Plan;
  planCreatedAt?: string;
  weeks: Record<number, WeekEntry>;
  checkins: Checkin[];
};
