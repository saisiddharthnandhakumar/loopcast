"use client";

import { safe } from "@/lib/safe-action";
import { useState, useTransition } from "react";
import { writePosts } from "@/app/post-actions";

export function WritePosts({ label, primary = true }: { label: string; primary?: boolean }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <button
        type="button"
        className={primary ? "btn primary" : "btn"}
        disabled={pending}
        aria-busy={pending}
        onClick={() =>
          start(async () => {
            setError(null);
            const r = await safe(writePosts);
            if (!r.ok) setError(r.error ?? "Couldn't write the posts.");
          })
        }
      >
        {pending ? "Writing…" : label}
      </button>
      {error ? (
        <p className="error-box" role="alert" style={{ marginTop: 12 }}>
          {error}
        </p>
      ) : null}
    </>
  );
}
