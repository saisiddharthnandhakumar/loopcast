import type { ActionResult } from "@/app/post-actions";

/** A dropped connection makes a server action throw in the browser; show it instead of crashing the page. */
export async function safe(fn: () => Promise<ActionResult>): Promise<ActionResult> {
  try {
    return await fn();
  } catch {
    return { ok: false, error: "Couldn't reach the server. Check your connection and try again." };
  }
}
