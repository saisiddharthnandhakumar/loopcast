/**
 * Mock provider: deterministic output grounded in the source asset and the brand files.
 * It returns the same shapes a real LLM would return for engine-prompt.md.
 */
import {
  CHANNELS,
  CTA,
  FORMAT_FIT,
  ICPS,
  OBJECTIVE_LEADS,
  ROUTING,
  type ChannelKey,
  type IcpId,
} from "@/lib/brand/knowledge";
import type { Lane } from "@/lib/db/schema";
import type {
  Campaign,
  EngineError,
  PlanEntry,
  PlanResult,
  SourceAsset,
  UnderstandResult,
} from "./types";

export const MIN_WORDS = 150;

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function sentences(body: string): string[] {
  return body
    .split(/\n+/)
    .flatMap((para) => para.split(/(?<=[.!?])\s+(?=[A-Z“"(])/))
    .map((s) => s.trim())
    .filter((s) => wordCount(s) >= 4);
}

const THESIS = /\b(bottleneck|problem|the point|the lesson|matters|is built to|is now|now)\b/i;
/** A real figure: digits outside word-tokens like "B2B" or "Q4". */
function hasFigure(s: string): boolean {
  return /\d/.test(s.replace(/\b[A-Za-z]+\d[A-Za-z0-9]*\b/g, ""));
}
const EVIDENCE = /\b(found|study|research|survey|data|showed?|analysed|analyzed|measured)\b/i;

export function understand(source: SourceAsset, campaign: Campaign): UnderstandResult | EngineError {
  const words = wordCount(source.body);
  if (words < MIN_WORDS) {
    return {
      error: "need_source_asset",
      ask: `The source has ${words} words. Paste the full article, transcript or report (at least ${MIN_WORDS} words) so every proof point can be quoted from it.`,
    };
  }
  const all = sentences(source.body);
  const opening = all.slice(0, 6);
  const coreClaim =
    opening.filter((s) => THESIS.test(s) && !hasFigure(s)).sort((a, b) => a.length - b.length)[0] ??
    all[0];

  // rank by how much evidence a sentence carries: a percentage, a named source, a year, a study verb
  const score = (x: string) =>
    (/\d+(\.\d+)?%/.test(x) ? 3 : 0) +
    (/\([^)]*(\d{4}|via|[A-Z][a-z]+)[^)]*\)/.test(x) ? 2 : 0) +
    (EVIDENCE.test(x) ? 2 : 0) +
    (hasFigure(x) ? 1 : 0);
  const proof = all
    .filter((x) => x !== coreClaim && score(x) >= 2)
    .sort((a, b) => score(b) - score(a))
    .slice(0, 5);
  if (proof.length < 3) {
    const longest = [...all]
      .filter((s) => s !== coreClaim && !proof.includes(s))
      .sort((a, b) => b.length - a.length);
    proof.push(...longest.slice(0, 3 - proof.length));
  }
  // keep source order so the reader can find each quote
  proof.sort((a, b) => source.body.indexOf(a) - source.body.indexOf(b));

  const icp = ICPS[campaign.primaryIcp];
  return {
    understanding: {
      core_claim: coreClaim,
      proof_points: proof,
      action: `${CTA[campaign.objective].label} → ${CTA[campaign.objective].destination}`,
      who_it_helps: `${icp.name}: ${icp.who}`,
      word_count: words,
    },
  };
}

const SPREAD: Partial<Record<ChannelKey, string>> = {
  "linkedin-post": "Early comments and dwell time carry it into the reader's network",
  "linkedin-carousel": "Saved carousels get forwarded inside teams",
  "linkedin-video": "A screen demo gets reposted by people who want to be seen knowing it",
  newsletter: "An opted-in inbox is the warmest place a link can land",
  "instagram-reel": "Saves and shares push a Reel past the follower base",
  "youtube-short": "Shorts are discovered by people who never followed you",
  "youtube-long": "Search keeps sending viewers for months, not hours",
  community: "Value-first posts get upvoted and quoted, and the leads show up in HDYHAU",
  "x-thread": "Bookmarked threads get quoted by founders and VCs",
};

/** icp.md §6a reach rationales for use case #1. */
const UC1_REACH: Partial<Record<string, string>> = {
  "buyers:linkedin-post:ICP-B":
    "Content leads benchmark themselves on LinkedIn between meetings; a hook about who distributes the content hits their “one-day content” fear in the 2-line preview.",
  "buyers:newsletter:ICP-B":
    "The inbox is their owned, highest-intent channel; a subject about tracked posts speaks to the board/CMO question they can't answer yet.",
  "buyers:youtube-short:ICP-B":
    "Watching one report become a week of tracked posts is easier to believe than reading about it, and Shorts reach people outside your followers.",
  "buyers:linkedin-carousel:ICP-C":
    "Agency leads forward a “show clients which post brought the lead” carousel to their team; it answers the monthly client call they dread.",
  "gtm-engineers:linkedin-carousel:ICP-F":
    "GTM engineers save and repost architecture teardowns; their reposts reach the buyers in their network.",
  "gtm-engineers:linkedin-video:ICP-F":
    "A “watch it run” demo proves taste better than a claim, and engineers repost what they'd want to copy.",
  "creators:instagram-reel:ICP-E":
    "Creators run 3–5 platforms with 4–6 tools; a POV Reel of one screen replacing them is native and save-worthy.",
  "creators:youtube-long:ICP-E":
    "“How I plan a week of content in one shot” is a search query creators already type; long-form builds trust before the waitlist ask.",
};

function why(icp: IcpId, key: ChannelKey): string {
  const fit = FORMAT_FIT[icp]?.[key] ?? `${ICPS[icp].short} use it to ${ICPS[icp].goal}.`;
  return `${fit} ${CHANNELS[key].behaviour}`;
}

function goal(key: ChannelKey, campaign: Campaign): string {
  const base =
    campaign.objective === "leads"
      ? "Pilot sign-ups via the tracked link"
      : campaign.objective === "awareness"
        ? "Reads of the source asset"
        : "Genuine comments from the audience";
  return `${base}. Measured by ${CHANNELS[key].metric.charAt(0).toLowerCase()}${CHANNELS[key].metric.slice(1)}`;
}

function entry(
  lane: Lane,
  icp: IcpId,
  key: ChannelKey,
  campaign: Campaign,
  opts: { core?: boolean; priority?: PlanEntry["priority"] } = {},
): PlanEntry {
  const dots = ROUTING[key][icp];
  const priority = opts.priority ?? (dots >= 3 ? "must" : dots === 2 ? "should" : "optional");
  const reach =
    UC1_REACH[`${lane}:${key}:${icp}`] ??
    `${SPREAD[key] ?? "It spreads natively on this platform"}, and ${ICPS[icp].short.toLowerCase()} act on it because it speaks to their goal: ${ICPS[icp].goal}.`;
  return {
    lane,
    icp_id: icp,
    channel: key,
    platform: CHANNELS[key].platform,
    format: CHANNELS[key].format,
    priority,
    core_trio: Boolean(opts.core),
    goal: goal(key, campaign),
    why_this_platform: why(icp, key),
    reach_rationale: reach,
  };
}

export function plan(campaign: Campaign): PlanResult {
  const items: PlanEntry[] = [];
  const skipped: PlanResult["skipped_platforms"] = [];
  const icp = campaign.primaryIcp;

  // Rule 7: the core trio first, aimed at the primary B2B ICP.
  items.push(
    entry("buyers", icp, "linkedin-post", campaign, { core: true, priority: "must" }),
    entry("buyers", icp, "newsletter", campaign, { core: true, priority: "must" }),
    entry("buyers", icp, "youtube-short", campaign, { core: true, priority: "must" }),
  );

  if (campaign.useCase === "use-case-1-self-promotion") {
    // icp.md §6a lanes
    if (campaign.lanes.includes("buyers")) items.push(entry("buyers", "ICP-C", "linkedin-carousel", campaign));
    if (campaign.lanes.includes("gtm-engineers")) {
      items.push(entry("gtm-engineers", "ICP-F", "linkedin-carousel", campaign));
      items.push(entry("gtm-engineers", "ICP-F", "linkedin-video", campaign));
    }
    if (campaign.lanes.includes("creators")) {
      items.push(entry("creators", "ICP-E", "instagram-reel", campaign, { priority: "must" }));
      items.push(entry("creators", "ICP-E", "youtube-long", campaign, { priority: "must" }));
    }
    if (!campaign.lanes.includes("gtm-engineers"))
      skipped.push({ platform: "LinkedIn (GTM engineers)", reason: "Lane turned off on the brief." });
    if (!campaign.lanes.includes("creators"))
      skipped.push({ platform: "Instagram + YouTube long-form (creators)", reason: "Lane turned off on the brief." });
    skipped.push(
      {
        platform: "Communities (Reddit, Slack)",
        reason:
          "This campaign promotes Loopcast itself, and many groups ban self-promotion. Revisit with a value-first method post once there is real data to share.",
      },
      {
        platform: "X",
        reason: "Only 4.1% of B2B marketers name X a best-results channel (DesignRush 2026); not worth a pilot-week slot.",
      },
    );
    if (!campaign.lanes.includes("creators"))
      skipped.push({
        platform: "Instagram for buyers",
        reason: "Fewer senior buyers than LinkedIn; content leads rate it optional (icp.md §4).",
      });
    return { plan: items, skipped_platforms: skipped };
  }

  // Custom brief: routing matrix for the primary ICP, objective lead channels first.
  const taken = new Set<ChannelKey>(["linkedin-post", "newsletter", "youtube-short"]);
  const order = [
    ...OBJECTIVE_LEADS[campaign.objective],
    ...(Object.keys(ROUTING) as ChannelKey[]).sort((a, b) => ROUTING[b][icp] - ROUTING[a][icp]),
  ];
  for (const key of order) {
    if (taken.has(key)) continue;
    taken.add(key);
    const dots = ROUTING[key][icp];
    if (dots >= 2 && items.length < 6) items.push(entry("other", icp, key, campaign));
    else
      skipped.push({
        platform: CHANNELS[key].label,
        reason:
          dots === 0
            ? `${ICPS[icp].short} skip it: ${FORMAT_FIT[icp]?.[key] ?? "low fit in icp.md §4"}`
            : dots === 1
              ? `Optional for ${ICPS[icp].short.toLowerCase()} (icp.md §4); kept out to protect focus.`
              : "Six lanes is the most one person can approve well in a week.",
      });
  }
  return { plan: items, skipped_platforms: skipped };
}
