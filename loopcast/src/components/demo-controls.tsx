"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { loadDemo, resetAll } from "@/app/demo-actions";
import type { ActionResult } from "@/app/post-actions";
import { safe } from "@/lib/safe-action";

type Pending = "demo" | "reset" | null;

/** Load demo and Reset sit in the sidebar. Both replace the current campaign, so each asks once before it runs. */
export function DemoControls({ onDone }: { onDone?: () => void }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState<Pending>(null);
  const [running, setRunning] = useState<Pending>(null);
  const [error, setError] = useState<string | null>(null);
  const [, start] = useTransition();

  const go = (which: "demo" | "reset") => {
    // set outside the transition so the progress line shows at once, not when the action ends
    setError(null);
    setRunning(which);
    start(async () => {
      const r: ActionResult = await safe(which === "demo" ? loadDemo : resetAll);
      setRunning(null);
      setConfirm(null);
      if (!r.ok) return setError(r.error ?? "Something went wrong.");
      onDone?.();
      router.push(which === "demo" ? "/results?view=sample" : "/brief");
    });
  };

  if (running)
    return (
      <div className="demo-controls" aria-live="polite">
        <p className="demo-status">
          <span className="spinner" aria-hidden />
          {running === "demo" ? "Loading the demo: planning, drafting, approving, scheduling, simulating 8 days…" : "Resetting…"}
        </p>
      </div>
    );

  if (confirm)
    return (
      <div className="demo-controls" role="group" aria-label={confirm === "demo" ? "Confirm load demo" : "Confirm reset"}>
        <p className="demo-status">
          {confirm === "demo"
            ? "This replaces the current campaign with the sample one, approves its drafts for you (one is left to review) and adds Sample data."
            : "This deletes the campaign, its posts, links, clicks and leads. It can't be undone."}
        </p>
        <div className="flex gap-2">
          <button type="button" className={`btn btn-sm ${confirm === "reset" ? "danger" : "primary"}`} onClick={() => go(confirm)}>
            {confirm === "demo" ? "Load demo" : "Delete all"}
          </button>
          <button type="button" className="btn ghost btn-sm" onClick={() => setConfirm(null)}>
            Cancel
          </button>
        </div>
      </div>
    );

  return (
    <div className="demo-controls">
      <div className="flex gap-2">
        <button type="button" className="btn btn-sm" onClick={() => setConfirm("demo")}>
          Load demo
        </button>
        <button type="button" className="btn ghost btn-sm" onClick={() => setConfirm("reset")}>
          Reset
        </button>
      </div>
      {error ? (
        <p className="error-box" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
