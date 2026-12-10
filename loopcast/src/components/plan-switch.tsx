"use client";

import { useOptimistic, useTransition } from "react";
import { setPlanItemSelected } from "@/app/actions";

export function PlanSwitch({ id, selected, locked, label }: { id: string; selected: boolean; locked: boolean; label: string }) {
  const [pending, start] = useTransition();
  const [on, setOn] = useOptimistic(selected);
  return (
    <input
      type="checkbox"
      className="switch"
      checked={on}
      disabled={locked}
      aria-busy={pending}
      aria-label={locked ? `${label} is part of the core trio and always generated` : `Include ${label}`}
      title={locked ? "Core trio: always generated" : undefined}
      onChange={(e) => {
        const next = e.target.checked;
        start(async () => {
          setOn(next);
          try {
            await setPlanItemSelected(id, next);
          } catch {
            /* the optimistic value reverts on its own when the transition ends */
          }
        });
      }}
    />
  );
}
