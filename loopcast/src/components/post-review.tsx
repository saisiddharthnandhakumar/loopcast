"use client";

import { safe } from "@/lib/safe-action";
import Link from "next/link";
import { useState, useTransition } from "react";
import { approvePost, regeneratePost, rejectPost, reopenPost, savePost, type ActionResult } from "@/app/post-actions";
import type { ChannelKey } from "@/lib/brand/knowledge";
import type { PostStatus } from "@/lib/db/schema";
import type { HookKey, PostChecks } from "@/lib/engine/writer";
import { PostPreview } from "./post-preview";

export interface ReviewPost {
  id: string;
  channel: ChannelKey;
  channelLabel: string;
  audience: string;
  format: string;
  hooks: Record<HookKey, string>;
  chosenHook: HookKey;
  body: string;
  scriptOrSlides: string[];
  cta: string;
  hashtags: string[];
  linkPlacement: string;
  checks: PostChecks;
  status: PostStatus;
  rejectReason: string | null;
  version: number;
  link: { url: string; code: string; utmContent: string } | null;
  coreTrio: boolean;
}

const ANGLE: Record<HookKey, string> = { A: "Data", B: "Contrarian", C: "Story" };
const STATUS: Record<PostStatus, { label: string; cls: string }> = {
  pending_approval: { label: "Needs review", cls: "pill warn" },
  approved: { label: "Approved", cls: "pill pos" },
  scheduled: { label: "Scheduled", cls: "pill pos" },
  rejected: { label: "Rejected", cls: "pill neg" },
  simulated_published: { label: "Simulated: published", cls: "pill" },
};

function scriptLabel(channel: ChannelKey) {
  if (channel === "newsletter") return { label: "Preview text", hint: "Shown after the subject in the inbox." };
  if (channel === "linkedin-carousel") return { label: "Slides", hint: "One slide per line." };
  if (channel === "youtube-long") return { label: "Title, thumbnail and chapters", hint: "One per line. Keep the thumbnail to 4 words." };
  if (["youtube-short", "instagram-reel", "linkedin-video"].includes(channel))
    return { label: "Script beats", hint: "One beat per line: time | say | on-screen text | b-roll." };
  return null;
}

function CheckList({ c }: { c: PostChecks }) {
  const items: { ok: boolean; hard: boolean; label: string; detail: string }[] = [
    { ok: c.numbers_sourced, hard: true, label: "Numbers come from the source", detail: c.numbers_sourced ? "Every figure is quoted or cited" : `Not found: ${c.unsourced_numbers.join(", ")}` },
    { ok: c.banned_phrases.length === 0, hard: true, label: "Brand voice", detail: c.banned_phrases.length ? `Banned: ${c.banned_phrases.join(", ")}` : "No banned phrases" },
    { ok: c.claims_honest, hard: true, label: "Honest claims", detail: c.claims_honest ? "No capability the pilot lacks" : "Mentions auto-posting or a guarantee" },
    { ok: c.platform_rules_ok, hard: true, label: "Platform rules", detail: c.platform_rules_ok ? "No bait, link placed where the platform allows" : c.platform_notes.join("; ") },
    { ok: c.hook_length_ok, hard: false, label: "Hook length", detail: c.hook_rule },
    { ok: c.length_ok, hard: false, label: "Length", detail: c.length_rule },
    { ok: c.hashtags_ok, hard: false, label: "Hashtags", detail: c.hashtag_rule },
  ];
  return (
    <ul className="checks" aria-label="Self-checks">
      {items.map((i) => (
        <li key={i.label} data-state={i.ok ? "pass" : i.hard ? "fail" : "warn"}>
          <span className="check-mark" aria-hidden>
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d={i.ok ? "M2.5 6.2 5 8.5l4.5-5" : i.hard ? "M3 3l6 6M9 3 3 9" : "M6 2.5v4.2M6 9.2v.1"} />
            </svg>
          </span>
          <span>
            <span className="font-medium">{i.label}</span>
            <span className="sub-line">
              {i.ok ? "" : i.hard ? "Blocks approval · " : "Warning · "}
              {i.detail}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function PostReview({ post }: { post: ReviewPost }) {
  const [hooks, setHooks] = useState(post.hooks);
  const [chosen, setChosen] = useState<HookKey>(post.chosenHook);
  const [body, setBody] = useState(post.body);
  const [script, setScript] = useState(post.scriptOrSlides.join("\n"));
  const [cta, setCta] = useState(post.cta);
  const [tags, setTags] = useState(post.hashtags.map((h) => `#${h}`).join(" "));
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const scriptLines = script.split("\n").filter((l) => l.trim());
  const tagList = tags.split(/[\s,]+/).map((t) => t.replace(/^#/, "")).filter(Boolean);
  const dirty =
    JSON.stringify([hooks, chosen, body.trim(), scriptLines.map((s) => s.trim()), cta.trim(), tagList]) !==
    JSON.stringify([post.hooks, post.chosenHook, post.body, post.scriptOrSlides, post.cta, post.hashtags]);
  const hardFail =
    !post.checks.numbers_sourced || post.checks.banned_phrases.length > 0 || !post.checks.claims_honest || !post.checks.platform_rules_ok;
  const locked = post.status === "simulated_published";
  const meta = scriptLabel(post.channel);

  const run = (fn: () => Promise<ActionResult>) =>
    start(async () => {
      setError(null);
      const r = await safe(fn);
      if (!r.ok) setError(r.error ?? "Something went wrong.");
    });

  const status = STATUS[post.status];

  return (
    <div className="review-detail">
      <div className="review-bar">
        <div style={{ minWidth: 0 }}>
          <h2 className="review-title">
            {post.channelLabel}
            {post.coreTrio ? <span className="pill accent">Core trio</span> : null}
          </h2>
          <p className="sub-line">
            {post.audience} · {post.format} · v{post.version}
          </p>
        </div>
        <span className={status.cls}>{status.label}</span>
      </div>
      <section className="decide" aria-label="Decision">
            {post.status === "approved" || post.status === "scheduled" ? (
              <>
                <p>
                  Approved. Tracked link <span className="mono">{post.link?.utmContent}</span> is ready, and the post can go on the{" "}
                  <Link href="/calendar" className="underline">
                    calendar
                  </Link>
                  .
                </p>
                <div className="decide-actions">
                  <button type="button" className="btn" disabled={pending} onClick={() => run(() => reopenPost(post.id))}>
                    Move back to review
                  </button>
                </div>
              </>
            ) : locked ? (
              <p>Simulated: published. The record is kept as it went out.</p>
            ) : rejecting ? (
              <form
                className="field"
                onSubmit={(e) => {
                  e.preventDefault();
                  run(async () => {
                    const r = await rejectPost(post.id, reason);
                    if (r.ok) setRejecting(false);
                    return r;
                  });
                }}
              >
                <label htmlFor="reject-why">Why reject it? (optional)</label>
                <input id="reject-why" className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Wrong audience for this hook" autoFocus />
                <div className="decide-actions">
                  <button type="submit" className="btn" disabled={pending}>
                    {pending ? "Rejecting…" : "Reject post"}
                  </button>
                  <button type="button" className="btn ghost" onClick={() => setRejecting(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                {dirty ? (
                  <p className="sub-line decide-hint">Save your edits first so the checks run on the text you approve.</p>
                ) : hardFail ? (
                  <p className="sub-line decide-hint">A self-check blocks approval (see below). Edit the post or regenerate it.</p>
                ) : (
                  <p className="sub-line decide-hint">Approving creates this post&apos;s tracked link and makes it schedulable. Publishing stays simulated.</p>
                )}
                <div className="decide-actions">
                  <button type="button" className="btn primary" disabled={pending || dirty || hardFail} onClick={() => run(() => approvePost(post.id))}>
                    {pending ? "Working…" : "Approve"}
                  </button>
                  {post.status !== "rejected" ? (
                    <button type="button" className="btn" disabled={pending} onClick={() => setRejecting(true)}>
                      Reject
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="btn ghost"
                    disabled={pending}
                    onClick={() => {
                      if (dirty && !window.confirm("Regenerating replaces your unsaved edits. Continue?")) return;
                      run(() => regeneratePost(post.id));
                    }}
                  >
                    Regenerate
                  </button>
                </div>
              </>
            )}
      </section>

      {post.status === "rejected" && post.rejectReason ? (
        <p className="notice" style={{ marginBottom: 16 }}>
          Rejected: {post.rejectReason}
        </p>
      ) : null}
      {error ? (
        <p className="error-box" role="alert" style={{ marginBottom: 16 }}>
          {error}
        </p>
      ) : null}

      <div className="review-cols">
        <form
          className="panel review-edit"
          aria-labelledby="edit-h"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => savePost(post.id, { hooks, chosenHook: chosen, body, scriptOrSlides: scriptLines, cta, hashtags: tagList }));
          }}
        >
          <header>
            <h3 id="edit-h">Edit</h3>
            <span className="meta">{dirty ? "Unsaved changes" : "Saved"}</span>
          </header>
          <fieldset className="field" disabled={locked}>
            <legend className="font-medium" style={{ marginBottom: 8 }}>
              Hook
            </legend>
            <div className="hooks">
              {(["A", "B", "C"] as const).map((k) => (
                <div key={k} className="hook-option" data-on={chosen === k || undefined}>
                  <label className="hook-pick">
                    <input type="radio" name="hook" value={k} checked={chosen === k} onChange={() => setChosen(k)} />
                    <span>
                      {k} · {ANGLE[k]}
                    </span>
                  </label>
                  <textarea
                    className="input textarea"
                    rows={2}
                    aria-label={`Hook ${k}, ${ANGLE[k]}`}
                    value={hooks[k]}
                    onChange={(e) => setHooks({ ...hooks, [k]: e.target.value })}
                  />
                </div>
              ))}
            </div>
          </fieldset>
          <div className="field">
            <label htmlFor="pv-body">{post.channel === "newsletter" ? "Email body" : ["youtube-short", "instagram-reel", "linkedin-video"].includes(post.channel) ? "Caption" : post.channel === "youtube-long" ? "Description" : "Post text"}</label>
            <textarea id="pv-body" className="input textarea" rows={12} value={body} onChange={(e) => setBody(e.target.value)} disabled={locked} />
          </div>
          {meta ? (
            <div className="field">
              <label htmlFor="pv-script">{meta.label}</label>
              <textarea id="pv-script" className="input textarea" rows={Math.min(8, Math.max(2, scriptLines.length + 1))} value={script} onChange={(e) => setScript(e.target.value)} disabled={locked} />
              <span className="hint">{meta.hint}</span>
            </div>
          ) : null}
          <div className="review-pair">
            <div className="field">
              <label htmlFor="pv-cta">Call to action</label>
              <input id="pv-cta" className="input" value={cta} onChange={(e) => setCta(e.target.value)} disabled={locked} />
            </div>
            <div className="field">
              <label htmlFor="pv-tags">Hashtags</label>
              <input id="pv-tags" className="input" value={tags} onChange={(e) => setTags(e.target.value)} disabled={locked} placeholder="None" />
            </div>
          </div>
          <dl className="kv">
            <dt>Format</dt>
            <dd>{post.format}</dd>
            <dt>Link goes</dt>
            <dd>{post.linkPlacement}</dd>
          </dl>
          {dirty ? (
            <div className="review-save">
              <button type="submit" className="btn primary" disabled={pending}>
                {pending ? "Saving…" : "Save and re-check"}
              </button>
              <button
                type="button"
                className="btn ghost"
                onClick={() => {
                  setHooks(post.hooks);
                  setChosen(post.chosenHook);
                  setBody(post.body);
                  setScript(post.scriptOrSlides.join("\n"));
                  setCta(post.cta);
                  setTags(post.hashtags.map((h) => `#${h}`).join(" "));
                }}
              >
                Discard
              </button>
            </div>
          ) : null}
        </form>

        <div className="review-side">
          <PostPreview
            p={{
              channel: post.channel,
              hook: hooks[chosen],
              body,
              scriptOrSlides: scriptLines,
              cta,
              hashtags: tagList,
              linkPlacement: post.linkPlacement,
              link: post.link?.url ?? null,
            }}
          />

          <section className="panel" aria-labelledby="checks-h">
            <header>
              <h3 id="checks-h">Self-check</h3>
              <span className="meta">{dirty ? "Re-runs when you save" : "engine-prompt.md step 6"}</span>
            </header>
            <CheckList c={post.checks} />
          </section>


        </div>
      </div>
    </div>
  );
}
