"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { addEngagement, clearSample, simulateNextDay } from "@/app/results-actions";
import type { ActionResult } from "@/app/post-actions";
import { safe } from "@/lib/safe-action";

function useRun() {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (fn: () => Promise<ActionResult>, after?: () => void) =>
    start(async () => {
      setError(null);
      const r = await safe(fn);
      if (!r.ok) setError(r.error ?? "Something went wrong.");
      else after?.();
    });
  return { pending, error, run };
}

export function SimControls({ nextDay, hasSample, view }: { nextDay: number; hasSample: boolean; view: "real" | "sample" }) {
  const { pending, error, run } = useRun();
  const router = useRouter();
  return (
    <div className="sim-controls">
      <div className="flex gap-2 flex-wrap justify-end">
        {hasSample ? (
          <button type="button" className="btn ghost" disabled={pending} onClick={() => run(clearSample, () => router.replace("/results", { scroll: false }))}>
            Clear sample data
          </button>
        ) : null}
        <button type="button" className="btn primary" disabled={pending || nextDay > 10} onClick={() => run(simulateNextDay, view === "sample" ? undefined : () => router.replace("/results?view=sample", { scroll: false }))}>
          {pending ? "Simulating…" : nextDay > 10 ? "Simulation done" : `Simulate day ${nextDay}`}
        </button>
      </div>
      <p className="sub-line">Adds Sample data only</p>
      {error ? (
        <p className="error-box" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function EngagementEntry({ postId, label }: { postId: string; label: string }) {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState({ likes: "", comments: "", saves: "", shares: "" });
  const { pending, error, run } = useRun();
  if (!open)
    return (
      <button type="button" className="btn ghost btn-sm" onClick={() => setOpen(true)}>
        Add engagement
      </button>
    );
  return (
    <form
      className="eng-form"
      aria-label={`Engagement for ${label}`}
      onSubmit={(e) => {
        e.preventDefault();
        run(
          () => addEngagement(postId, { likes: +v.likes, comments: +v.comments, saves: +v.saves, shares: +v.shares }),
          () => setOpen(false),
        );
      }}
    >
      {(["likes", "comments", "saves", "shares"] as const).map((k) => (
        <label key={k} className="eng-field">
          <span>{k[0].toUpperCase() + k.slice(1)}</span>
          <input className="input num" inputMode="numeric" pattern="[0-9]*" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value.replace(/\D/g, "") })} />
        </label>
      ))}
      <button type="submit" className="btn btn-sm" disabled={pending}>
        {pending ? "Saving…" : "Save"}
      </button>
      <button type="button" className="btn ghost btn-sm" onClick={() => setOpen(false)}>
        Cancel
      </button>
      {error ? (
        <p className="error-box" role="alert" style={{ gridColumn: "1 / -1" }}>
          {error}
        </p>
      ) : null}
    </form>
  );
}
