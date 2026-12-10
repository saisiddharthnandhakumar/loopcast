import "server-only";
import * as mock from "./mock";
import { recommend } from "./recommend";
import { schedule } from "./scheduler";
import { checkPost, writePost } from "./writer";
import { buildSystemPrompt } from "./prompt";
import type { EngineError, Task, TaskResult } from "./types";

/**
 * The single entry point for all generation. Swap LLM_PROVIDER to plug in a real model:
 * send buildSystemPrompt(...) as the system message, ask for the task's slice of the
 * engine-prompt.md JSON contract, and parse it into the same result types.
 */
export async function generate<T extends Task>(task: T): Promise<TaskResult<T> | EngineError> {
  const provider = process.env.LLM_PROVIDER ?? "mock";

  if (provider !== "mock") {
    // Built now so the prompt is ready and testable; only the network call is missing.
    if ("source" in task) buildSystemPrompt(task.source, task.campaign);
    return {
      error: "provider_not_configured",
      ask: `LLM_PROVIDER="${provider}" has no client yet. Set LLM_PROVIDER=mock or add the provider in lib/engine/generate.ts.`,
    };
  }

  switch (task.kind) {
    case "understand":
      return mock.understand(task.source, task.campaign) as TaskResult<T> | EngineError;
    case "plan":
      return mock.plan(task.campaign) as TaskResult<T>;
    case "post": {
      const draft = writePost(task);
      // engine-prompt.md step 6: the self-check runs on every draft, mock or LLM
      const checks = checkPost(task.item.channel, draft, task.source.body);
      return { draft, checks } as TaskResult<T>;
    }
    case "schedule":
      return { calendar: schedule(task.items, task.campaign.useCase, task.anchor, task.taken) } as TaskResult<T>;
    case "recommend":
      return recommend(task.input) as TaskResult<T>;
    default:
      return { error: "not_implemented", ask: "This task arrives in a later step." };
  }
}

export function isEngineError(x: unknown): x is EngineError {
  return typeof x === "object" && x !== null && "error" in x;
}
