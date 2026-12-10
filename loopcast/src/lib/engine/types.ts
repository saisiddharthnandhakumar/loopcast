import type { Lane, Objective, UseCase } from "@/lib/db/schema";
import type { ChannelKey, IcpId } from "@/lib/brand/knowledge";

/** The campaign block of engine-prompt.md. */
export interface Campaign {
  objective: Objective;
  useCase: UseCase;
  lanes: Lane[];
  primaryIcp: IcpId;
  landingUrl: string;
  campaignSlug: string;
}

export interface SourceAsset {
  title: string;
  body: string;
}

export interface PlanEntry {
  lane: Lane;
  icp_id: IcpId;
  channel: ChannelKey;
  platform: string;
  format: string;
  priority: "must" | "should" | "optional";
  core_trio: boolean;
  goal: string;
  why_this_platform: string;
  reach_rationale: string;
}

export interface UnderstandResult {
  understanding: {
    core_claim: string;
    proof_points: string[];
    action: string;
    who_it_helps: string;
    word_count: number;
  };
}

export interface PlanResult {
  plan: PlanEntry[];
  skipped_platforms: { platform: string; reason: string }[];
}

export interface EngineError {
  error: "need_source_asset" | "provider_not_configured" | "not_implemented";
  ask: string;
}

/** Every generation task goes through generate(); Step 3+ adds posts, calendar, evergreen, recommend. */
export type Task =
  | { kind: "understand"; source: SourceAsset; campaign: Campaign }
  | { kind: "plan"; source: SourceAsset; campaign: Campaign; understanding: UnderstandResult["understanding"] }
  | {
      kind: "post";
      source: SourceAsset;
      campaign: Campaign;
      understanding: UnderstandResult["understanding"];
      item: { lane: Lane; icpId: IcpId; channel: ChannelKey };
      /** 0 for the first draft; regenerate passes the next version number for a different take. */
      variant: number;
      postCount: number;
    }
  | {
      kind: "schedule";
      campaign: Campaign;
      items: import("./scheduler").ScheduleItem[];
      /** Day 1 as a YYYY-MM-DD date in IST. */
      anchor: string;
      taken: { day: number; channel: string; at: Date }[];
    }
  | { kind: "recommend"; input: import("./recommend").RecommendInput };

export type TaskResult<T extends Task> = T extends { kind: "understand" }
  ? UnderstandResult
  : T extends { kind: "plan" }
    ? PlanResult
    : T extends { kind: "post" }
      ? PostResult
      : T extends { kind: "schedule" }
        ? { calendar: import("./scheduler").CalendarSlot[] }
        : T extends { kind: "recommend" }
          ? import("./recommend").RecommendResult
          : never;

export interface PostResult {
  draft: import("./writer").PostDraft;
  checks: import("./writer").PostChecks;
}
