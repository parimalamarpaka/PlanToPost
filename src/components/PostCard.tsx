"use client";
import { useState } from "react";
import type { Post, PostEntry } from "@/lib/types";
import { Why } from "./Status";

type Field = {
  key: keyof Omit<Post, "repurpose">;
  label: string;
  long?: boolean;
};
const FIELDS: Field[] = [
  { key: "hook", label: "Hook (first 3 seconds)" },
  { key: "script", label: "Script", long: true },
  { key: "thumbnailText", label: "Thumbnail text" },
  { key: "caption", label: "Caption", long: true },
  { key: "cta", label: "Call to action" },
];

export function postToText(p: Post) {
  return [
    p.title,
    "",
    `Hook: ${p.hook}`,
    "",
    "Script:",
    p.script,
    "",
    `Thumbnail text: ${p.thumbnailText}`,
    "",
    "Caption:",
    p.caption,
    "",
    `CTA: ${p.cta}`,
    ...(p.repurpose.length
      ? [
          "",
          "Repurpose:",
          ...p.repurpose.map((r) => `- ${r.platform}: ${r.note}`),
        ]
      : []),
  ].join("\n");
}

export default function PostCard({
  entry,
  index,
  onRegenerate,
  onSave,
  onReset,
  onPhoto,
}: {
  entry: PostEntry;
  index: number;
  onRegenerate: () => Promise<void>;
  onSave: (p: Post) => void;
  onReset: () => void;
  onPhoto: (file: File) => Promise<void>;
}) {
  const post = entry.edited ?? entry.original;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Post>(post);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(postToText(post));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setErr("Couldn't copy. Select the text and copy it by hand.");
    }
  }

  const [photoBusy, setPhotoBusy] = useState(false);
  async function addPhoto(file: File | undefined) {
    if (!file) return;
    setPhotoBusy(true);
    setBusy(true);
    setErr("");
    try {
      await onPhoto(file);
      setEditing(false);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Couldn't use that photo. Try again.");
    } finally {
      setPhotoBusy(false);
      setBusy(false);
    }
  }

  async function regenerate() {
    setBusy(true);
    setErr("");
    try {
      await onRegenerate();
      setEditing(false);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Regenerate failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className={`card relative ${busy ? "opacity-60" : ""}`}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="chip">Post {index + 1}</span>
        <span className="text-sm text-muted">{post.format}</span>
        <span className="text-sm text-muted">· {post.pillar}</span>
        {entry.edited && (
          <span className="chip !bg-amber-100 !text-amber-800">
            Edited by you
          </span>
        )}
        {entry.regenerateCount > 0 && (
          <span className="text-xs text-muted">
            Version {entry.regenerateCount + 1}
          </span>
        )}
        {entry.photo && <span className="chip">Written from your photo</span>}
      </div>

      {editing ? (
        <div className="grid gap-3 lg:grid-cols-2">
          <label className="block lg:col-span-2">
            <span className="text-sm font-bold text-muted">Title</span>
            <input
              className="field mt-1"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            />
          </label>
          {FIELDS.map((f) => (
            <label
              key={f.key}
              className={`block ${f.key === "script" ? "lg:row-span-2" : ""}`}
            >
              <span className="text-sm font-bold text-muted">{f.label}</span>
              {f.long ? (
                <textarea
                  className={`field mt-1 ${f.key === "script" ? "min-h-32 lg:min-h-72" : "min-h-32"}`}
                  value={draft[f.key]}
                  onChange={(e) =>
                    setDraft({ ...draft, [f.key]: e.target.value })
                  }
                />
              ) : (
                <input
                  className="field mt-1"
                  value={draft[f.key]}
                  onChange={(e) =>
                    setDraft({ ...draft, [f.key]: e.target.value })
                  }
                />
              )}
            </label>
          ))}
          {draft.repurpose.map((r, i) => (
            <label key={i} className="block">
              <span className="text-sm font-bold text-muted">
                Repurpose: {r.platform}
              </span>
              <textarea
                className="field mt-1 min-h-20"
                value={r.note}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    repurpose: draft.repurpose.map((x, j) =>
                      j === i ? { ...x, note: e.target.value } : x,
                    ),
                  })
                }
              />
            </label>
          ))}
          <div className="flex flex-wrap gap-2 pt-1 lg:col-span-2">
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                onSave(draft);
                setEditing(false);
              }}
            >
              Save changes
            </button>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setEditing(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start gap-4">
            {entry.photo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={entry.photo}
                alt="Your uploaded photo"
                className="h-20 w-28 shrink-0 rounded-xl object-cover lg:h-28 lg:w-40"
              />
            )}
            <h3 className="text-xl font-extrabold leading-snug lg:text-2xl">
              {post.title}
            </h3>
          </div>
          <div className="mt-4 grid gap-6 lg:grid-cols-[3fr_2fr]">
            <dl className="space-y-3">
              {FIELDS.filter((f) => f.key === "hook" || f.key === "script").map(
                (f) => (
                  <div key={f.key}>
                    <dt className="text-sm font-bold text-muted">{f.label}</dt>
                    <dd
                      className={`whitespace-pre-line ${f.key === "hook" ? "rounded-xl bg-bg px-4 py-3 text-lg font-semibold" : ""}`}
                    >
                      {post[f.key]}
                    </dd>
                  </div>
                ),
              )}
            </dl>
            <dl className="space-y-3 lg:border-l lg:border-line lg:pl-6">
              {FIELDS.filter((f) => f.key !== "hook" && f.key !== "script").map(
                (f) => (
                  <div key={f.key}>
                    <dt className="text-sm font-bold text-muted">{f.label}</dt>
                    <dd
                      className={`whitespace-pre-line ${f.key === "thumbnailText" ? "text-lg font-extrabold uppercase tracking-wide text-accent-dark" : ""}`}
                    >
                      {post[f.key]}
                    </dd>
                  </div>
                ),
              )}
              {post.repurpose.length > 0 && (
                <div>
                  <dt className="text-sm font-bold text-muted">Repurpose</dt>
                  <dd>
                    <ul className="mt-1 space-y-2">
                      {post.repurpose.map((r, i) => (
                        <li
                          key={i}
                          className="rounded-xl bg-accent-soft px-3 py-2 text-[15px]"
                        >
                          <b className="text-accent-dark">{r.platform}:</b>{" "}
                          {r.note}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>
          </div>
          <Why>{post.why}</Why>
        </>
      )}

      {err && <p className="mt-3 text-sm font-semibold text-rose-700">{err}</p>}

      {!editing && (
        <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
          <button
            className="btn btn-primary btn-sm"
            onClick={copy}
            disabled={busy}
          >
            {copied ? "Copied!" : "Copy"}
          </button>
          <button
            className="btn btn-ghost btn-sm"
            onClick={regenerate}
            disabled={busy}
          >
            {busy && !photoBusy ? "Writing a new version..." : "Regenerate"}
          </button>
          <label
            className={`btn btn-ghost btn-sm cursor-pointer ${busy ? "pointer-events-none opacity-50" : ""}`}
          >
            {photoBusy ? "Reading your photo..." : entry.photo ? "Use a different photo" : "Add a photo"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={busy}
              onChange={(e) => {
                addPhoto(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setDraft(post);
              setEditing(true);
            }}
            disabled={busy}
          >
            Edit
          </button>
          {entry.edited && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={onReset}
              disabled={busy}
            >
              Reset to original
            </button>
          )}
        </div>
      )}
    </article>
  );
}
