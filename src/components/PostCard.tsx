"use client";
import { useState } from "react";
import type { Post, PostEntry } from "@/lib/types";
import { Why } from "./Status";

type Field = { key: keyof Omit<Post, "repurpose">; label: string; long?: boolean };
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
    ...(p.repurpose.length ? ["", "Repurpose:", ...p.repurpose.map((r) => `- ${r.platform}: ${r.note}`)] : []),
  ].join("\n");
}

export default function PostCard({
  entry,
  index,
  onRegenerate,
  onSave,
  onReset,
}: {
  entry: PostEntry;
  index: number;
  onRegenerate: () => Promise<void>;
  onSave: (p: Post) => void;
  onReset: () => void;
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
        {entry.edited && <span className="chip !bg-amber-100 !text-amber-800">Edited by you</span>}
        {entry.regenerateCount > 0 && <span className="text-xs text-muted">Version {entry.regenerateCount + 1}</span>}
      </div>

      {editing ? (
        <div className="space-y-3">
          <label className="block">
            <span className="text-sm font-bold text-muted">Title</span>
            <input className="field mt-1" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          </label>
          {FIELDS.map((f) => (
            <label key={f.key} className="block">
              <span className="text-sm font-bold text-muted">{f.label}</span>
              {f.long ? (
                <textarea
                  className="field mt-1 min-h-32"
                  value={draft[f.key]}
                  onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                />
              ) : (
                <input className="field mt-1" value={draft[f.key]} onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })} />
              )}
            </label>
          ))}
          {draft.repurpose.map((r, i) => (
            <label key={i} className="block">
              <span className="text-sm font-bold text-muted">Repurpose: {r.platform}</span>
              <textarea
                className="field mt-1 min-h-20"
                value={r.note}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    repurpose: draft.repurpose.map((x, j) => (j === i ? { ...x, note: e.target.value } : x)),
                  })
                }
              />
            </label>
          ))}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                onSave(draft);
                setEditing(false);
              }}
            >
              Save changes
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <h3 className="text-xl font-extrabold leading-snug">{post.title}</h3>
          <dl className="mt-3 space-y-3">
            {FIELDS.map((f) => (
              <div key={f.key}>
                <dt className="text-sm font-bold text-muted">{f.label}</dt>
                <dd className={`whitespace-pre-line ${f.key === "hook" ? "text-lg font-semibold" : ""}`}>{post[f.key]}</dd>
              </div>
            ))}
            {post.repurpose.length > 0 && (
              <div>
                <dt className="text-sm font-bold text-muted">Repurpose</dt>
                <dd>
                  <ul className="mt-1 space-y-2">
                    {post.repurpose.map((r, i) => (
                      <li key={i} className="rounded-xl bg-accent-soft px-3 py-2 text-[15px]">
                        <b className="text-accent-dark">{r.platform}:</b> {r.note}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
          <Why>{post.why}</Why>
        </>
      )}

      {err && <p className="mt-3 text-sm font-semibold text-rose-700">{err}</p>}

      {!editing && (
        <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
          <button className="btn btn-primary btn-sm" onClick={copy} disabled={busy}>
            {copied ? "Copied!" : "Copy"}
          </button>
          <button className="btn btn-ghost btn-sm" onClick={regenerate} disabled={busy}>
            {busy ? "Writing a new version..." : "Regenerate"}
          </button>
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
            <button className="btn btn-ghost btn-sm" onClick={onReset} disabled={busy}>
              Reset to original
            </button>
          )}
        </div>
      )}
    </article>
  );
}
