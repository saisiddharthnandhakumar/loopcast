/**
 * Mock post writer (engine-prompt.md step 3 ADAPT + step 6 SELF-CHECK).
 * Every post is built from the source's own core claim and proof points, the ICP's fear/goal
 * (icp.md §2), the platform's structure (icp.md §3) and the §6/§6a hook examples.
 * A real LLM provider returns the same PostDraft shape; checkPost() runs on both.
 */
import { BRAND, CHANNELS, CTA, ICPS, SOURCED_BENCHMARKS, type ChannelKey, type IcpId } from "@/lib/brand/knowledge";
import type { Lane } from "@/lib/db/schema";
import type { Campaign, SourceAsset, UnderstandResult } from "./types";

export type HookKey = "A" | "B" | "C";
export const HOOK_ANGLES: Record<HookKey, string> = { A: "Data", B: "Contrarian", C: "Story" };

export interface PostDraft {
  hooks: Record<HookKey, string>;
  chosen_hook: HookKey;
  body: string;
  script_or_slides: string[];
  cta: string;
  link_placement: string;
  hashtags: string[];
}

export interface PostChecks {
  hook_length_ok: boolean;
  hook_rule: string;
  length_ok: boolean;
  length_rule: string;
  banned_phrases: string[];
  hashtags_ok: boolean;
  hashtag_rule: string;
  numbers_sourced: boolean;
  unsourced_numbers: string[];
  claims_honest: boolean;
  platform_rules_ok: boolean;
  platform_notes: string[];
}

export interface WriteInput {
  source: SourceAsset;
  campaign: Campaign;
  understanding: UnderstandResult["understanding"];
  item: { lane: Lane; icpId: IcpId; channel: ChannelKey };
  variant: number;
  postCount: number;
}

/* ---------------- helpers over the source ---------------- */

interface Proof {
  full: string;
  short: string;
  attribution: string | null;
  pct: string | null;
}

function parseProof(p: string): Proof {
  const m = p.match(/\s*\(([^)]*)\)\.?\s*$/);
  const attribution = m ? m[1] : null;
  let text = (m ? p.slice(0, m.index) : p).trim().replace(/\.$/, "");
  const colon = text.indexOf(": ");
  if (colon > 0 && colon < text.length / 2) text = text.slice(colon + 2);
  text = text.charAt(0).toUpperCase() + text.slice(1);
  const short = text.split(/,\s(?:while|so|but|and)\s/)[0];
  const pct = p.match(/\d+(?:\.\d+)?%/)?.[0] ?? null;
  return { full: `${text}.`, short, attribution, pct };
}

function pick<T>(arr: T[], v: number, offset = 0): T {
  return arr[(v + offset) % arr.length];
}

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const cite = (p: Proof) => (p.attribution ? `${p.full.replace(/\.$/, "")} (${p.attribution}).` : p.full);

function rotate<T>(arr: T[], v: number): T[] {
  if (!arr.length) return arr;
  const k = v % arr.length;
  return [...arr.slice(k), ...arr.slice(0, k)];
}

/* ---------------- audience-specific lines (icp.md §2, §6, §6a) ---------------- */

const QUESTION: Record<IcpId, string> = {
  "ICP-A": "Which of your posts brought a demo last month, and how do you know?",
  "ICP-B": "When the CMO asks which channel brought a lead, what do you show today?",
  "ICP-C": "What do you put in front of a client when they ask what the posts produced?",
  "ICP-D": "How do you count the referrals that start with a partner's post?",
  "ICP-E": "Which of your posts actually sold your last cohort?",
  "ICP-F": "How would you wire the routing differently?",
};

const STORY_HOOK: Record<string, string[]> = {
  "buyers:linkedin-post": ["Your team made the content. Who's distributing it?", "We published our best piece once. Then nothing happened."],
  "buyers:newsletter": ["The QBR slide content teams never have", "One asset, every channel, every lead traced"],
  "buyers:youtube-short": ["Watch one report become a week of tracked posts.", "One article in. A week of posts out. Every lead traced."],
  "buyers:linkedin-carousel": ["Agencies: show clients which post brought the lead.", "Your client asks what the posts produced. Here's the answer."],
  "gtm-engineers:linkedin-carousel": ["I gave an AI 6 ICPs and 5 platforms. Here's its logic.", "The prompt stack behind our distribution engine."],
  "gtm-engineers:linkedin-video": ["Watch the engine pick a channel, a hook and a link.", "The routing matrix, running live."],
  "creators:instagram-reel": ["POV: hooks, links and schedule for IG + YT. One screen.", "I closed 6 tabs. This replaced them."],
  "creators:youtube-long": ["How I Plan, Track and Schedule a Week of Content in One Shot", "One Video In, a Week of Posts Out (and Every Link Tracked)"],
};

function storyHook(input: WriteInput, v: number): string {
  const key = `${input.item.lane}:${input.item.channel}`;
  if (input.campaign.useCase === "use-case-1-self-promotion" && STORY_HOOK[key]) return pick(STORY_HOOK[key], v);
  const kind = input.source.title ? "piece" : "post";
  return pick(
    [`We published one ${kind} and moved on. Here's what we missed.`, `This ${kind} reached a few people. It deserved more.`],
    v,
  );
}

function contrarianHook(input: WriteInput, v: number): string {
  const claim = input.understanding.core_claim.replace(/\.$/, "");
  return pick([`Stop making more content. ${claim}.`, `More content won't fix it. ${claim}.`], v);
}

function dataHook(proofs: Proof[], v: number, maxWords: number): string {
  const withPct = proofs.filter((p) => p.pct);
  const p = pick(withPct.length ? withPct : proofs, v);
  const h = p.short.endsWith(".") ? p.short : `${p.short}.`;
  if (words(h) <= maxWords) return h;
  return h.split(/\s+/).slice(0, maxWords).join(" ").replace(/[,;:]$/, "") + "…";
}

function ctaFor(input: WriteInput): string {
  const { lane, channel } = input.item;
  if (input.campaign.useCase === "use-case-1-self-promotion") {
    if (lane === "gtm-engineers") return "Comment “ENGINE” and I'll reply with the teardown";
    if (lane === "creators") return channel === "youtube-long" ? "Join the waitlist, link in the description" : "Join the waitlist, link in bio";
    if (channel === "newsletter") return "Join the pilot";
    return "Read how it works";
  }
  return CTA[input.campaign.objective].label;
}

function linkLine(cta: string): string {
  return /^comment/i.test(cta) ? `${cta}.` : `${cta}: link in the first comment.`;
}

function whereLink(channel: ChannelKey, cta: string): string {
  if (/link in (bio|the description)/i.test(cta) || /^comment/i.test(cta)) return "";
  if (channel.startsWith("linkedin")) return " Link's in the first comment.";
  if (channel === "instagram-reel") return " Link's in the bio.";
  return " It's in the description.";
}

/** On-screen text: the hook's first sentence if short, else its first six words. */
function onScreen(hook: string): string {
  const first = hook.split(/(?<=[.?!])\s/)[0];
  return words(first) <= 9 ? first : hook.split(" ").slice(0, 6).join(" ") + "…";
}

/* ---------------- writers per channel (icp.md §3 structures) ---------------- */

function linkedinPost(input: WriteInput, proofs: Proof[], hooks: Record<HookKey, string>, chosen: HookKey): PostDraft {
  const icp = ICPS[input.item.icpId];
  const three = rotate(proofs, input.variant).slice(0, 3);
  const uc1 = input.campaign.useCase === "use-case-1-self-promotion";
  const soWhat = uc1
    ? "The fix isn't more content. It's one asset, adapted per platform, a tracked link on every post, and a human approving each one."
    : `If you're trying to ${icp.goal}, start there.`;
  const cta = ctaFor(input);
  const body = [
    hooks[chosen],
    "",
    input.understanding.core_claim,
    "",
    "Three numbers worth sitting with:",
    ...three.map((p) => cite(p)),
    "",
    soWhat,
    "",
    QUESTION[input.item.icpId],
    "",
    linkLine(cta),
  ].join("\n");
  return {
    hooks,
    chosen_hook: chosen,
    body,
    script_or_slides: [],
    cta,
    link_placement: CHANNELS[input.item.channel].linkPlacement,
    hashtags: pick([["B2BMarketing", "ContentDistribution"], ["ContentMarketing", "B2B", "Attribution"]], input.variant),
  };
}

function newsletter(input: WriteInput, proofs: Proof[], hooks: Record<HookKey, string>, chosen: HookKey): PostDraft {
  const icp = ICPS[input.item.icpId];
  const three = rotate(proofs, input.variant).slice(0, 3);
  const soWhat = [
    "So what: the work is already done once. It just isn't reaching anyone.",
    "So what: measuring the wrong channel means funding the wrong one.",
    "So what: the gap is in what tools can see, not in what buyers do.",
  ];
  const cta = ctaFor(input);
  const preview = pick(
    [`${icp.short} keep asking the same question. Here's the short answer.`, "Three numbers, one fix, and a pilot spot if you want one."],
    input.variant,
  );
  const body = [
    "Hi there,",
    "",
    input.understanding.core_claim,
    "",
    ...three.flatMap((p, i) => [`**${cite(p)}**`, soWhat[i % soWhat.length], ""]),
    input.campaign.useCase === "use-case-1-self-promotion"
      ? "Loopcast takes one asset, writes a native post per channel, puts a tracked link on each, and asks a human to approve every one before anything goes out."
      : `This is the part that matters if you want to ${icp.goal}.`,
    "",
    "One thing to try this week: take the best piece you published last quarter, give it a separate link for each channel you share it on, and add a required “How did you hear about us?” field to the form it leads to. Compare the two answers after seven days.",
    "",
    `[${cta}]`,
    "",
    "P.S. Hit reply and tell me which channel brought your last good lead. I read every answer.",
  ].join("\n");
  return {
    hooks,
    chosen_hook: chosen,
    body,
    script_or_slides: [preview],
    cta,
    link_placement: CHANNELS.newsletter.linkPlacement,
    hashtags: [],
  };
}

/** Timed beats, stored as "time|say|on-screen|b-roll". */
function videoScript(input: WriteInput, proofs: Proof[], hooks: Record<HookKey, string>, chosen: HookKey, seconds: number): PostDraft {
  const uc1 = input.campaign.useCase === "use-case-1-self-promotion";
  const p = pick(proofs, input.variant);
  const steps = uc1
    ? [
        ["Paste one asset and pick the goal.", "1 asset in", "Screen: the Brief screen with the article pasted"],
        ["It picks the audience and platform, and says why.", "Who × where × why", "Screen: the Channels plan, lanes and reasons"],
        ["You approve each post. Each gets its own tracked link.", "Approve → tracked link", "Screen: the approval queue, then a short link"],
      ]
    : rotate(proofs, input.variant)
        .slice(0, 3)
        .map((q) => [q.full, q.pct ?? q.short.split(" ").slice(0, 4).join(" "), "Text card over the source document"]);
  const end = seconds;
  const beats = [
    `0–3s|${hooks[chosen]}|${onScreen(hooks[chosen])}|Close-up: the source article, scrolling`,
    `3–10s|${input.understanding.core_claim} ${p.full}|${p.pct ? `${p.pct}` : "Published once. Then nothing."}|One link shared, then a flat analytics line`,
    ...steps.map((s, i) => {
      const a = 10 + i * Math.round((end - 15) / 3);
      const b = 10 + (i + 1) * Math.round((end - 15) / 3);
      return `${a}–${b}s|${s[0]}|${s[1]}|${s[2]}`;
    }),
    `${end - 5}–${end}s|${ctaFor(input)}.${whereLink(input.item.channel, ctaFor(input))}|${ctaFor(input)}|End card: the Loopcast mark`,
  ];
  const caption = [
    hooks[chosen],
    "",
    input.understanding.core_claim,
    p.attribution ? `${p.full.replace(/\.$/, "")} (${p.attribution}).` : p.full,
    uc1 ? "Scheduling and upload are simulated in the pilot; every post is approved by a person first." : "",
    "",
    `${ctaFor(input)}.`,
  ]
    .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
    .join("\n");
  const tags =
    input.item.channel === "instagram-reel"
      ? ["contentcreator", "contentstrategy", "creatortips", "b2bmarketing"]
      : ["Shorts", "B2BMarketing"];
  return {
    hooks,
    chosen_hook: chosen,
    body: caption,
    script_or_slides: beats,
    cta: ctaFor(input),
    link_placement: CHANNELS[input.item.channel].linkPlacement,
    hashtags: tags,
  };
}

function carousel(input: WriteInput, proofs: Proof[], hooks: Record<HookKey, string>, chosen: HookKey): PostDraft {
  const uc1 = input.campaign.useCase === "use-case-1-self-promotion";
  const forEngineers = input.item.lane === "gtm-engineers";
  const middle = forEngineers
    ? [
        "Inputs: company.md, icp.md and one source asset. Nothing else.",
        "Routing: a 6-ICP × 9-channel matrix decides who sees it where, with a reason per pick.",
        "Hooks: ICP fear × platform hook style × one proof point quoted from the source.",
        "Checks: every number must exist in the source or a cited benchmark, or the post fails.",
        "Links: one UTM per post, minted only when a human approves it.",
        "The loop: when the UTM says LinkedIn and the form says Slack, keep both. That's dark social.",
      ]
    : uc1
      ? [
          "Your client asks: what did the posts actually produce?",
          ...rotate(proofs, input.variant).slice(0, 2).map((p) => cite(p)),
          "One source asset becomes a native post per channel.",
          "Every post carries its own tracked link.",
          "The report is a table: channel → clicks → leads → what they said.",
        ]
      : rotate(proofs, input.variant)
          .slice(0, 5)
          .map((p) => cite(p));
  const cta = ctaFor(input);
  const slides = [hooks[chosen], ...middle.slice(0, 6), `${cta}. Save this for your next launch.`];
  const body = [
    hooks[chosen],
    "",
    input.understanding.core_claim,
    "",
    `${slides.length} slides. ${QUESTION[input.item.icpId]}`,
    "",
    linkLine(cta),
  ].join("\n");
  return {
    hooks,
    chosen_hook: chosen,
    body,
    script_or_slides: slides,
    cta,
    link_placement: CHANNELS[input.item.channel].linkPlacement,
    hashtags: forEngineers ? ["GTMEngineering", "AI"] : ["B2BMarketing", "Agencies"],
  };
}

function youtubeLong(input: WriteInput, proofs: Proof[], hooks: Record<HookKey, string>, chosen: HookKey): PostDraft {
  const thumb = pick(["1 video, 10 posts", "Track every sale", "One screen week"], input.variant);
  const chapters = [
    "0:00 Why one good video reaches almost no one",
    "0:45 The source: what to feed it",
    "2:00 Picking audience × platform (and why)",
    "3:30 Hooks for Reels, Shorts and carousels",
    "5:00 Tracked links and the waitlist form",
    "6:30 What to post next week",
  ];
  const p = pick(proofs, input.variant);
  const body = [
    `${ctaFor(input)}: {{link}}`,
    "",
    hooks[chosen],
    "",
    input.understanding.core_claim,
    cite(p),
    "Scheduling and upload are shown as a simulated workflow in the pilot.",
    "",
    "Chapters",
    ...chapters,
  ].join("\n");
  return {
    hooks,
    chosen_hook: chosen,
    body,
    script_or_slides: [`Title: ${hooks[chosen]}`, `Thumbnail: ${thumb}`, ...chapters],
    cta: ctaFor(input),
    link_placement: CHANNELS["youtube-long"].linkPlacement,
    hashtags: [],
  };
}

function generic(input: WriteInput, proofs: Proof[], hooks: Record<HookKey, string>, chosen: HookKey): PostDraft {
  const three = rotate(proofs, input.variant).slice(0, 3);
  const isCommunity = input.item.channel === "community";
  const body = isCommunity
    ? [
        `TL;DR: ${input.understanding.core_claim}`,
        "",
        ...three.map((p) => `- ${cite(p)}`),
        "",
        `Method: all figures above are quoted from "${input.source.title}". I work on this, so weigh accordingly.`,
        "",
        QUESTION[input.item.icpId],
      ].join("\n")
    : [hooks[chosen], "", ...three.map((p, i) => `${i + 1}/ ${cite(p)}`), "", QUESTION[input.item.icpId]].join("\n");
  return {
    hooks,
    chosen_hook: chosen,
    body,
    script_or_slides: [],
    cta: ctaFor(input),
    link_placement: CHANNELS[input.item.channel].linkPlacement,
    hashtags: [],
  };
}

/* ---------------- entry ---------------- */

const HOOK_WORDS: Partial<Record<ChannelKey, number>> = {
  "linkedin-post": 12,
  "linkedin-carousel": 12,
  "linkedin-video": 12,
  "instagram-reel": 12,
  "youtube-short": 12,
  "x-thread": 14,
  community: 16,
};

export function writePost(input: WriteInput): PostDraft {
  const proofs = input.understanding.proof_points.map(parseProof);
  const v = input.variant;
  const max = HOOK_WORDS[input.item.channel] ?? 12;
  let hooks: Record<HookKey, string>;
  if (input.item.channel === "newsletter") {
    const withPct = proofs.find((p) => p.pct);
    const who = ICPS[input.item.icpId].short.toLowerCase().replace(/s$/, "");
    hooks = {
      A: withPct ? `The ${withPct.pct} number every ${who} should see` : "The number behind our last launch",
      B: input.campaign.useCase === "use-case-1-self-promotion" ? `1 asset → ${input.postCount} tracked posts (how)` : "Stop publishing once",
      C: storyHook(input, v),
    };
  } else if (input.item.channel === "youtube-long") {
    hooks = {
      A: pick(["How to Turn 1 Video Into 10 Posts (and Track Every Sale)", "The 1 → 10 Content System, Step by Step"], v),
      B: "Stop Posting More. Distribute What You Already Made.",
      C: storyHook(input, v),
    };
  } else {
    hooks = { A: dataHook(proofs, v, max), B: contrarianHook(input, v), C: storyHook(input, v) };
  }
  // Story leads for self-promotion (the §6a hooks were written for it); data leads otherwise.
  const chosen: HookKey = input.campaign.useCase === "use-case-1-self-promotion" ? "C" : "A";

  switch (input.item.channel) {
    case "linkedin-post":
      return linkedinPost(input, proofs, hooks, chosen);
    case "newsletter":
      return newsletter(input, proofs, hooks, chosen);
    case "youtube-short":
      return videoScript(input, proofs, hooks, chosen, 40);
    case "linkedin-video":
      return videoScript(input, proofs, hooks, chosen, 45);
    case "instagram-reel":
      return videoScript(input, proofs, hooks, chosen, 25);
    case "linkedin-carousel":
      return carousel(input, proofs, hooks, chosen);
    case "youtube-long":
      return youtubeLong(input, proofs, hooks, chosen);
    default:
      return generic(input, proofs, hooks, chosen);
  }
}

/* ---------------- self-check (engine-prompt.md step 6) ---------------- */

const LENGTH: Partial<Record<ChannelKey, [number, number]>> = {
  "linkedin-post": [120, 220],
  newsletter: [180, 300],
  community: [150, 350],
};

/** Numbers that carry a claim: percentages, decimals, multipliers, or anything 11 and up. */
function claimNumbers(text: string): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(/(?<![\w.])(\d+(?:[.,]\d+)?)(%|x\b)?/g)) {
    const n = m[1];
    const isClaim = Boolean(m[2]) || /[.,]/.test(n) || Number(n.replace(",", "")) > 10;
    if (isClaim) out.add(n + (m[2] ?? ""));
  }
  return [...out];
}

export function checkPost(
  channel: ChannelKey,
  post: { hooks: Record<HookKey, string>; chosen_hook: HookKey; body: string; script_or_slides: string[]; hashtags: string[] },
  sourceBody: string,
): PostChecks {
  const hook = post.hooks[post.chosen_hook];
  let hook_length_ok = true;
  let hook_rule = "";
  if (channel === "newsletter") {
    hook_length_ok = hook.length <= 45;
    hook_rule = `Subject ${hook.length}/45 characters`;
  } else if (channel === "youtube-long") {
    const thumb = post.script_or_slides.find((s) => s.startsWith("Thumbnail:"))?.slice(10).trim() ?? "";
    hook_length_ok = hook.length <= 70 && words(thumb) <= 4;
    hook_rule = `Title ${hook.length}/70 characters, thumbnail ${words(thumb)}/4 words`;
  } else {
    const max = HOOK_WORDS[channel] ?? 12;
    hook_length_ok = words(hook) <= max;
    hook_rule = `Hook ${words(hook)}/${max} words`;
  }

  const range = LENGTH[channel];
  const bodyWords = words(post.body.replace(/\*\*/g, ""));
  const length_ok = range ? bodyWords >= range[0] && bodyWords <= range[1] : true;
  const length_rule = range ? `${bodyWords} words (${range[0]}–${range[1]})` : `${bodyWords} words`;

  const all = [Object.values(post.hooks).join("\n"), post.body, post.script_or_slides.map((s) => (s.includes("|") ? s.split("|").slice(1).join(" ") : s)).join("\n")]
    .join("\n")
    .replace(/\b\d{1,2}:\d{2}\b/g, "");
  const lower = all.toLowerCase();
  const banned_phrases = BRAND.bannedPhrases.filter((p) => lower.includes(p));

  const maxTags = channel === "instagram-reel" ? 5 : channel.startsWith("linkedin") ? 3 : 5;
  const minTags = channel === "instagram-reel" ? 3 : 0;
  const hashtags_ok = post.hashtags.length >= minTags && post.hashtags.length <= maxTags;
  const hashtag_rule = `${post.hashtags.length} hashtags (${minTags}–${maxTags})`;

  const allowed = sourceBody + "\n" + SOURCED_BENCHMARKS.join("\n");
  const unsourced_numbers = claimNumbers(all).filter((n) => !allowed.includes(n));

  const claims_honest = !/(auto-?upload|auto-?post|posts? for you automatically|guaranteed?)/i.test(all) || /simulated/i.test(all);

  const platform_notes: string[] = [];
  if (/\bagree\?/i.test(all)) platform_notes.push("Engagement bait (“Agree?”)");
  if (/\bDM (?:me|you)\b.*automatic/i.test(all)) platform_notes.push("Auto-DM promise");
  if (channel.startsWith("linkedin") && /https?:\/\//.test(post.body)) platform_notes.push("Link in the LinkedIn post body cuts reach; put it in the first comment");
  if (channel === "newsletter" && (post.body.match(/\[[^\]]+\]/g)?.length ?? 0) > 2) platform_notes.push("More than 2 links in the email");

  return {
    hook_length_ok,
    hook_rule,
    length_ok,
    length_rule,
    banned_phrases,
    hashtags_ok,
    hashtag_rule,
    numbers_sourced: unsourced_numbers.length === 0,
    unsourced_numbers,
    claims_honest,
    platform_rules_ok: platform_notes.length === 0,
    platform_notes,
  };
}

/** Hard rules block approval; soft rules (length, hashtags) only warn. */
export function blockingIssues(c: PostChecks): string[] {
  const out: string[] = [];
  if (c.banned_phrases.length) out.push(`Banned phrases: ${c.banned_phrases.join(", ")}`);
  if (!c.numbers_sourced) out.push(`Numbers not in the source or a cited benchmark: ${c.unsourced_numbers.join(", ")}`);
  if (!c.claims_honest) out.push("Claims a capability the pilot doesn't have");
  if (!c.platform_rules_ok) out.push(...c.platform_notes);
  return out;
}
