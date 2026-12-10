/**
 * Structured facts lifted from brand/company.md and brand/icp.md.
 * The raw files are also injected verbatim into the LLM prompt (see engine/prompt.ts);
 * this module is what the mock provider and the UI read. Keep the two in step.
 */
import type { Lane, Objective } from "@/lib/db/schema";

export const BRAND = {
  name: "Loopcast",
  oneLiner:
    "Turn one piece of B2B content into tracked reach and real leads, across every channel your buyers use, with one approval click.",
  category: "AI content distribution + lightweight attribution",
  stage: "Prototype heading into a pilot; raising pre-seed (not yet closed). Sandbox publishing only, clearly labelled.",
  voice:
    "A sharp growth marketer talking to a peer: specific, numerate, a little opinionated, never hype-y.",
  voiceDo: "Lead with the insight, concrete nouns, short sentences, one idea per line on social.",
  bannedPhrases: [
    "game-changer",
    "revolutionise",
    "revolutionize",
    "unlock",
    "in today's fast-paced world",
    "agree?",
    "thrilled to announce",
  ],
  pillars: [
    "Distribution is the bottleneck now, not creation.",
    "One asset, many native shapes.",
    "Every link tells you something.",
    "Human approves, machine does the rest.",
  ],
} as const;

export type IcpId = "ICP-A" | "ICP-B" | "ICP-C" | "ICP-D" | "ICP-E" | "ICP-F";

export interface Icp {
  id: IcpId;
  name: string;
  short: string;
  family: "GTM builders" | "Creators" | "GTM engineers";
  who: string;
  goal: string;
  fear: string;
  credibility: string;
  win: string;
}

export const ICPS: Record<IcpId, Icp> = {
  "ICP-A": {
    id: "ICP-A",
    name: "The Solo Founder-Marketer",
    short: "Founders",
    family: "GTM builders",
    who: "Seed to Series A B2B SaaS founders, 5–40 people, no dedicated marketer",
    goal: "be seen as the expert in their niche and get inbound demos without hiring",
    fear: "looking salesy in public, or wasting time on posts that get 40 likes from friends",
    credibility: "Has this person actually built something?",
    win: "One good piece turned into a week of posts in my voice, and I know which one got me demos.",
  },
  "ICP-B": {
    id: "ICP-B",
    name: "The Lean Content / Demand-Gen Lead",
    short: "Content leads",
    family: "GTM builders",
    who: "Content and demand-gen managers at Series A–C B2B SaaS, marketing team of 2–6",
    goal: "prove content drives pipeline and get budget renewed",
    fear: "the board or CMO asking how content drives growth, with no answer",
    credibility: "methodology, sample size, named sources",
    win: "A channel-by-lead-source table I can paste into my QBR deck.",
  },
  "ICP-C": {
    id: "ICP-C",
    name: "The B2B Content Agency Lead",
    short: "Agencies",
    family: "GTM builders",
    who: "Boutique B2B content and growth agencies, 3–30 people, 5–20 retainer clients",
    goal: "protect margin and win renewals without hiring",
    fear: "the monthly 'what did we actually get?' client call",
    credibility: "Will my client think this is our work, and is it brand-safe?",
    win: "Swap the brand file, run it, and hand the client a monthly distribution report.",
  },
  "ICP-D": {
    id: "ICP-D",
    name: "The Expertise-Led Services Firm",
    short: "Services firms",
    family: "GTM builders",
    who: "Partners and marketing managers at B2B consulting, research and advisory firms",
    goal: "be the cited authority and turn insight into referrals",
    fear: "reputational risk, or anything that looks cheap, viral or salesy",
    credibility: "depth, data, the firm's name, peer endorsements",
    win: "Leads say 'I saw your partner's post' and we can count them.",
  },
  "ICP-E": {
    id: "ICP-E",
    name: "The Educator-Creator",
    short: "Creators",
    family: "Creators",
    who: "Solo or small creator businesses teaching marketing, GTM, AI tools or careers",
    goal: "post consistently and convert audience to course, cohort or sponsor revenue",
    fear: "burnout from daily posting and the algorithm killing reach",
    credibility: "Will this format perform?",
    win: "One screen: every hook, every link and every scheduled post across Instagram and YouTube.",
  },
  "ICP-F": {
    id: "ICP-F",
    name: "The GTM Engineer",
    short: "GTM engineers",
    family: "GTM engineers",
    who: "GTM, growth and RevOps engineers wiring AI into go-to-market",
    goal: "build systems, not do tasks, and be known for taste in how they wire AI into GTM",
    fear: "brittle automations and looking like a prompt-copier",
    credibility: "Show me the architecture, the prompts and the data flow.",
    win: "I can see how it thinks and plug it into my own GTM stack.",
  },
};

/** A distribution surface: a platform plus a format, with its tracking defaults (company.md §10). */
export type ChannelKey =
  | "linkedin-post"
  | "linkedin-carousel"
  | "linkedin-video"
  | "newsletter"
  | "instagram-reel"
  | "youtube-short"
  | "youtube-long"
  | "community"
  | "x-thread";

export interface ChannelSpec {
  key: ChannelKey;
  platform: "linkedin" | "newsletter" | "instagram" | "youtube" | "reddit" | "x";
  label: string;
  format: string;
  utmSource: string;
  utmMedium: string;
  /** One platform-behaviour fact from icp.md §3, quoted closely. */
  behaviour: string;
  metric: string;
  linkPlacement: string;
  shape: string;
}

export const CHANNELS: Record<ChannelKey, ChannelSpec> = {
  "linkedin-post": {
    key: "linkedin-post",
    platform: "linkedin",
    label: "LinkedIn post",
    format: "text_post",
    utmSource: "linkedin",
    utmMedium: "organic-social",
    behaviour: "Readers decide in the first 2 lines before “…see more”, mostly on mobile between meetings.",
    metric: "Link clicks → leads, and comments from ICP titles",
    linkPlacement: "First comment",
    shape: "120–220 words, hook under 12 words, 0–3 hashtags",
  },
  "linkedin-carousel": {
    key: "linkedin-carousel",
    platform: "linkedin",
    label: "LinkedIn carousel",
    format: "document",
    utmSource: "linkedin",
    utmMedium: "organic-social",
    behaviour: "Carousels and documents get saved and shared internally (“sending this to my team”).",
    metric: "Saves and reposts → link clicks",
    linkPlacement: "First comment",
    shape: "7–8 slides, one idea per slide",
  },
  "linkedin-video": {
    key: "linkedin-video",
    platform: "linkedin",
    label: "LinkedIn screen demo",
    format: "short",
    utmSource: "linkedin",
    utmMedium: "short-video",
    behaviour: "Talking-head or screen demo, captions on, 30–60 seconds, GTM insight first.",
    metric: "Completion → link clicks",
    linkPlacement: "First comment",
    shape: "30–60s, captions on",
  },
  newsletter: {
    key: "newsletter",
    platform: "newsletter",
    label: "Email newsletter",
    format: "newsletter",
    utmSource: "newsletter",
    utmMedium: "email",
    behaviour: "Read in morning triage; the subject decides open or archive in about a second. Opens are inflated by Apple Mail Privacy Protection, so judge on clicks.",
    metric: "Click-to-open, clicks → leads",
    linkPlacement: "CTA button",
    shape: "Subject ≤ 45 chars, 180–300 words, one CTA button",
  },
  "instagram-reel": {
    key: "instagram-reel",
    platform: "instagram",
    label: "Instagram Reel + carousel",
    format: "reel",
    utmSource: "instagram",
    utmMedium: "short-video",
    behaviour: "Thumb-scroll, often sound-off; the swipe decision takes 1–2 seconds. Caption links aren't clickable.",
    metric: "Saves + shares → bio-link clicks",
    linkPlacement: "Link in bio + per-post code",
    shape: "Reel 15–30s or a 7–8 slide carousel",
  },
  "youtube-short": {
    key: "youtube-short",
    platform: "youtube",
    label: "YouTube Short",
    format: "short",
    utmSource: "youtube",
    utmMedium: "short-video",
    behaviour: "Swipe feed like Reels, slightly more search-adjacent; descriptions hold clickable links.",
    metric: "Completion → description-link clicks",
    linkPlacement: "Description, first line",
    shape: "30–45s: hook 0–3s, problem, 3 steps, CTA",
  },
  "youtube-long": {
    key: "youtube-long",
    platform: "youtube",
    label: "YouTube long-form",
    format: "long_video",
    utmSource: "youtube",
    utmMedium: "long-video",
    behaviour: "People search and choose to watch; title and thumbnail decide the click, the first 30 seconds decide retention.",
    metric: "Average view duration → description-link clicks",
    linkPlacement: "Description, first line",
    shape: "6–8 min walkthrough, thumbnail text ≤ 4 words",
  },
  community: {
    key: "community",
    platform: "reddit",
    label: "Community post",
    format: "community_post",
    utmSource: "reddit",
    utmMedium: "community",
    behaviour: "Skeptical, upvotes value and downvotes promotion; many groups ban self-promo or links.",
    metric: "Comments, upvotes + HDYHAU mentions",
    linkPlacement: "Only where the group allows links",
    shape: "150–350 words, TL;DR first",
  },
  "x-thread": {
    key: "x-thread",
    platform: "x",
    label: "X thread",
    format: "text_post",
    utmSource: "x",
    utmMedium: "organic-social",
    behaviour: "Fast and opinionated; only 4.1% of B2B marketers name X a best-results channel (DesignRush 2026).",
    metric: "Bookmarks, link clicks",
    linkPlacement: "Reply under the first post",
    shape: "5–7 post thread",
  },
};

/** icp.md §4 routing matrix. 3 = must, 2 = should, 1 = optional, 0 = skip. */
type Dots = 0 | 1 | 2 | 3;
export const ROUTING: Record<ChannelKey, Record<IcpId, Dots>> = {
  "linkedin-post": { "ICP-A": 3, "ICP-B": 3, "ICP-C": 3, "ICP-D": 3, "ICP-E": 1, "ICP-F": 3 },
  "linkedin-carousel": { "ICP-A": 1, "ICP-B": 3, "ICP-C": 2, "ICP-D": 2, "ICP-E": 1, "ICP-F": 3 },
  "linkedin-video": { "ICP-A": 1, "ICP-B": 1, "ICP-C": 2, "ICP-D": 1, "ICP-E": 1, "ICP-F": 2 },
  newsletter: { "ICP-A": 1, "ICP-B": 3, "ICP-C": 2, "ICP-D": 3, "ICP-E": 2, "ICP-F": 1 },
  "instagram-reel": { "ICP-A": 1, "ICP-B": 1, "ICP-C": 2, "ICP-D": 0, "ICP-E": 3, "ICP-F": 0 },
  "youtube-short": { "ICP-A": 2, "ICP-B": 2, "ICP-C": 3, "ICP-D": 1, "ICP-E": 3, "ICP-F": 1 },
  "youtube-long": { "ICP-A": 1, "ICP-B": 2, "ICP-C": 2, "ICP-D": 1, "ICP-E": 3, "ICP-F": 2 },
  community: { "ICP-A": 3, "ICP-B": 2, "ICP-C": 1, "ICP-D": 0, "ICP-E": 2, "ICP-F": 2 },
  "x-thread": { "ICP-A": 1, "ICP-B": 1, "ICP-C": 1, "ICP-D": 0, "ICP-E": 2, "ICP-F": 2 },
};

/** icp.md §2 format-fit lines, per ICP and channel family. */
export const FORMAT_FIT: Partial<Record<IcpId, Partial<Record<ChannelKey, string>>>> = {
  "ICP-A": {
    "linkedin-post": "It's their stage: founders who post consistently see 33% more leads (LinkedIn Founder-Led Playbook via SEJ).",
    community: "They lurk in communities for unfiltered operator truth; posting there earns credibility a brand page can't.",
    "youtube-short": "Good for personality, but only if it takes minutes, not hours.",
    newsletter: "Only if they already have a list; otherwise it's a later channel.",
  },
  "ICP-B": {
    "linkedin-post": "They need execs to amplify: employees drive about 30% of a company's LinkedIn engagement (Cognism).",
    "linkedin-carousel": "Report data needs visual chunks; a carousel turns one report into 8 shareable insights.",
    newsletter: "Their owned, highest-intent channel: B2B newsletters average 38.6% open and 3.42% CTR (Tofu 2026).",
    "youtube-short": "Turns report highlights into top-of-funnel reach they can't get from text.",
    "youtube-long": "Turns report highlights into top-of-funnel reach they can't get from text.",
    community: "Secondary: useful for raw-data discussion, risky for brand.",
  },
  "ICP-C": {
    "youtube-short": "Clients pay a premium for video, and clipping is a high-value, low-effort deliverable.",
    "linkedin-post": "Ghostwriting in the client founder's voice is their core service.",
    "linkedin-carousel": "Ghostwriting in the client founder's voice is their core service.",
    newsletter: "A recurring retainer deliverable that's easy to report on.",
    community: "Rarely used: clients fear brand risk.",
  },
  "ICP-D": {
    "linkedin-post": "Partners' personal credibility is the product; long, POV-led posts fit how they want to be seen.",
    newsletter: "Their client-retention channel, where readers expect depth.",
    "youtube-short": "Only as a calm talking-head explainer. No trends, no memes.",
    community: "Low fit with their brand-risk appetite.",
  },
  "ICP-E": {
    "instagram-reel": "Home turf: carousels teach and get saved, Reels drive discovery.",
    "youtube-short": "Shorts for reach; long-form is their source asset to chop into clips.",
    "youtube-long": "Long-form is their source asset to chop into dozens of clips, and it builds trust before a cohort pitch.",
    "linkedin-post": "A growing secondary channel for B2B-topic creators wanting brand deals with SaaS companies.",
    newsletter: "An owned list to escape algorithm risk.",
  },
  "ICP-F": {
    "linkedin-post": "Their professional stage; build-in-public teardowns earn saves and reposts.",
    "linkedin-carousel": "Build-in-public teardowns (“how this engine picks a channel”) earn saves and reposts.",
    "linkedin-video": "“Watch it run” demos prove taste better than claims.",
    "youtube-long": "Full build walkthroughs, as a secondary channel.",
    community: "Technical depth and template sharing.",
    "x-thread": "Technical depth and template sharing.",
  },
};

/** icp.md §5 objective → lead channels. */
export const OBJECTIVE_LEADS: Record<Objective, ChannelKey[]> = {
  awareness: ["linkedin-post", "youtube-short"],
  engagement: ["linkedin-post", "community"],
  leads: ["newsletter", "linkedin-carousel"],
};

/** company.md §9 CTAs. */
export const CTA: Record<Objective, { label: string; destination: string }> = {
  awareness: { label: "Read the full piece", destination: "Source asset (tracked)" },
  engagement: { label: "Which of these 3 do you see most?", destination: "Native comments" },
  leads: { label: "Join the pilot", destination: "Source asset page with the pilot form + HDYHAU" },
};

export const OBJECTIVES: { id: Objective; label: string; detail: string }[] = [
  { id: "leads", label: "Inbound leads", detail: "Pilot sign-ups through the form on the source page" },
  { id: "awareness", label: "Awareness", detail: "Reads of the source asset" },
  { id: "engagement", label: "Engagement", detail: "Real conversations in comments" },
];

export const LANES: { id: Lane; label: string; audience: string; detail: string; core?: boolean }[] = [
  {
    id: "buyers",
    label: "Buyers",
    audience: "ICP-B, ICP-C, B2B brands",
    detail: "Distribution plus lead-source proof. Holds the core trio, always generated first.",
    core: true,
  },
  {
    id: "gtm-engineers",
    label: "GTM engineers",
    audience: "ICP-F",
    detail: "The taste: how the engine decides ICP × platform × hook × link. Amplifiers.",
  },
  {
    id: "creators",
    label: "Creators",
    audience: "ICP-E",
    detail: "The one-shot view on Instagram and YouTube. Secondary reach lane.",
  },
];

/** company.md §2: the only third-party figures generated posts may cite, with attribution. */
export const SOURCED_BENCHMARKS = [
  "Only 11% of teams name blogs as their top impact driver, while social (32%) and video (16–21%) lead. (Benchmarker × Contentful, 2026)",
  "Only 35% of B2B marketers have a scalable content model. (Semrush via Powered by Search)",
  "A 12-month study found a 90% gap between software attribution and self-reported data for dark-social channels. (Recast)",
  "B2B newsletters average 38.6% open and 3.42% CTR. (Tofu 2026)",
  "Founders who post consistently see 33% more leads. (LinkedIn Founder-Led Playbook via SEJ)",
  "Employees drive about 30% of a company's LinkedIn engagement. (Cognism)",
];

/** Human labels for plan_item.format codes. */
export const FORMAT_LABEL: Record<string, string> = {
  text_post: "Text post",
  document: "Document carousel",
  short: "Vertical video, under 60s",
  newsletter: "Email",
  reel: "Reel, 9:16",
  long_video: "Long-form video",
  community_post: "Community post",
};
