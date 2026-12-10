"use client";

import { useEffect } from "react";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <>
      <div className="title-row">
        <div>
          <h1>Something went wrong</h1>
          <p className="sub">The page hit an error, often a dropped connection. Nothing was published; your posts and approvals are saved.</p>
        </div>
        <button type="button" className="btn primary" onClick={() => retry()}>
          Try again
        </button>
      </div>
    </>
  );
}
