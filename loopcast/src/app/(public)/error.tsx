"use client";

import { useEffect } from "react";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="standalone">
      <div className="standalone-card">
        <h1>This page didn&apos;t load</h1>
        <p className="sub">Often a dropped connection. Nothing you typed was sent.</p>
        <button type="button" className="btn primary" style={{ justifySelf: "start" }} onClick={() => retry()}>
          Try again
        </button>
      </div>
    </main>
  );
}
