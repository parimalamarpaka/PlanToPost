import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { SYSTEM } from "./prompts";

const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";

let client: Anthropic | null = null;
function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("The server is missing ANTHROPIC_API_KEY. Add it in Vercel → Settings → Environment Variables.");
  }
  client ??= new Anthropic();
  return client;
}

function extractJson(text: string): unknown {
  let t = text.trim();
  t = t.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON object in the reply");
  return JSON.parse(t.slice(start, end + 1));
}

export type ImageInput = { mediaType: "image/jpeg" | "image/png" | "image/webp"; data: string };

async function callOnce(prompt: string, effort: "low" | "medium", withFallback: boolean, image?: ImageInput) {
  const content = image
    ? [
        { type: "image" as const, source: { type: "base64" as const, media_type: image.mediaType, data: image.data } },
        { type: "text" as const, text: prompt },
      ]
    : prompt;
  const base = {
    model: MODEL,
    max_tokens: 32000,
    system: SYSTEM,
    output_config: { effort },
    messages: [{ role: "user" as const, content }],
  };
  const params = withFallback
    ? { ...base, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }
    : base;
  const msg = await getClient().beta.messages.stream(params).finalMessage();
  if (msg.stop_reason === "refusal") throw new Error("The AI declined this request. Try rewording your answers.");
  if (msg.stop_reason === "max_tokens") throw new Error("The reply was cut off. Please try again.");
  return msg.content
    .filter((b) => b.type === "text")
    .map((b) => (b as { text: string }).text)
    .join("");
}

/** One Claude call that must return JSON matching `schema`. Retries once on bad JSON. */
export async function generateJson<T>(
  prompt: string,
  schema: z.ZodType<T>,
  effort: "low" | "medium" = "low",
  image?: ImageInput,
): Promise<T> {
  let lastErr: unknown;
  let withFallback = true;
  for (let attempt = 0; attempt < 2; attempt++) {
    let text: string;
    try {
      text = await callOnce(prompt, effort, withFallback, image);
    } catch (e) {
      // If the fallback option isn't accepted on this account, retry without it.
      if (withFallback && e instanceof Anthropic.BadRequestError && /fallback/i.test(e.message)) {
        withFallback = false;
        text = await callOnce(prompt, effort, false, image);
      } else {
        throw e;
      }
    }
    try {
      return schema.parse(extractJson(text));
    } catch (e) {
      lastErr = e;
      console.error("Invalid JSON from Claude (attempt", attempt + 1, ")", e);
    }
  }
  throw new Error(`The AI's answer wasn't in the expected shape. ${lastErr instanceof Error ? lastErr.message.slice(0, 200) : ""}`);
}
