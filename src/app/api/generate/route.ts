import { NextResponse } from "next/server";
import { generateJson } from "@/lib/claude";
import { checkinPrompt, photoPrompt, planPrompt, regeneratePrompt, weekPrompt } from "@/lib/prompts";
import type { ImageInput } from "@/lib/claude";
import { mockCheckin, mockPlan, mockPost, mockWeek } from "@/lib/mock";
import { CheckinResultSchema, PlanSchema, PostSchema, WeekSchema } from "@/lib/types";
import type { Answers, CheckinInput, Plan, Post } from "@/lib/types";

export const maxDuration = 300;

type Body =
  | { kind: "plan"; answers: Answers }
  | { kind: "week"; answers: Answers; plan: Plan; week: number }
  | { kind: "post"; answers: Answers; plan: Plan; week: number; current: Post; others: Post[] }
  | { kind: "photo"; answers: Answers; plan: Plan; week: number; current: Post; others: Post[]; image: ImageInput }
  | { kind: "checkin"; answers: Answers; plan: Plan; input: CheckinInput; lastWeekPosts: Post[] };

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const mock = process.env.MOCK_AI === "1";

  try {
    switch (body.kind) {
      case "plan":
        if (mock) return NextResponse.json(mockPlan(body.answers));
        return NextResponse.json(await generateJson(planPrompt(body.answers), PlanSchema, "medium"));
      case "week":
        if (mock) return NextResponse.json(mockWeek(body.week, body.plan.cadence.postsPerWeek));
        return NextResponse.json(await generateJson(weekPrompt(body.answers, body.plan, body.week), WeekSchema));
      case "post":
        if (mock) return NextResponse.json(mockPost(body.week));
        return NextResponse.json(
          await generateJson(regeneratePrompt(body.answers, body.plan, body.week, body.current, body.others), PostSchema),
        );
      case "photo": {
        if (!["image/jpeg", "image/png", "image/webp"].includes(body.image?.mediaType) || !body.image?.data) {
          return NextResponse.json({ error: "Please upload a JPG, PNG or WebP photo." }, { status: 400 });
        }
        if (mock) return NextResponse.json({ ...mockPost(body.week), title: "Written from your photo: the golden hour bridge" });
        return NextResponse.json(
          await generateJson(
            photoPrompt(body.answers, body.plan, body.week, body.current, body.others),
            PostSchema,
            "low",
            body.image,
          ),
        );
      }
      case "checkin":
        if (mock) return NextResponse.json(mockCheckin(body.input.week, body.plan.cadence.postsPerWeek));
        return NextResponse.json(
          await generateJson(checkinPrompt(body.answers, body.plan, body.input, body.lastWeekPosts), CheckinResultSchema),
        );
      default:
        return NextResponse.json({ error: "Unknown request" }, { status: 400 });
    }
  } catch (e) {
    console.error(e);
    const message = e instanceof Error ? e.message : "Something went wrong";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
