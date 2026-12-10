"use client";

import { useActionState } from "react";
import { submitLead, type LeadState } from "@/app/lead-actions";

export function LeadForm({ slug, utmContent }: { slug: string; utmContent: string }) {
  const [state, action, pending] = useActionState<LeadState, FormData>(submitLead, {});
  if (state.ok)
    return (
      <div className="lead-done" role="status">
        <h2>You&apos;re on the list.</h2>
        <p>Thanks. We read every “how did you hear about us” answer; it&apos;s how we find the channels our links can&apos;t see.</p>
      </div>
    );
  const v = state.values ?? {};
  return (
    <form action={action} className="lead-form" noValidate>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="utm_content" value={utmContent} />
      <div className="field">
        <label htmlFor="lf-name">Name</label>
        <input id="lf-name" name="name" className="input" autoComplete="name" required defaultValue={v.name} />
      </div>
      <div className="field">
        <label htmlFor="lf-email">Work email</label>
        <input id="lf-email" name="email" type="email" className="input" autoComplete="email" spellCheck={false} required defaultValue={v.email} />
      </div>
      <div className="field">
        <label htmlFor="lf-company">
          Company <span className="hint">(optional)</span>
        </label>
        <input id="lf-company" name="company" className="input" autoComplete="organization" defaultValue={v.company} />
      </div>
      <div className="field">
        <label htmlFor="lf-hdyhau">How did you hear about us?</label>
        <input id="lf-hdyhau" name="hdyhau" className="input" required placeholder="e.g. a LinkedIn post, a Slack group, a colleague…" defaultValue={v.hdyhau} />
        <span className="hint">In your own words. Required: it shows us the channels our tracking can&apos;t see.</span>
      </div>
      {state.error ? (
        <p className="error-box" role="alert">
          {state.error}
        </p>
      ) : null}
      <button type="submit" className="btn primary" disabled={pending}>
        {pending ? "Joining…" : "Join the pilot"}
      </button>
    </form>
  );
}
