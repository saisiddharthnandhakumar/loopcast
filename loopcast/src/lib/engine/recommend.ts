/**
 * Next-action rules (company.md §11, v1, deterministic). Each rule only fires for a channel with
 * enough data: at least 50 clicks or 48 hours since its first post went out. Every action carries
 * the numbers that triggered it. Runs separately on real and on sample data; never on a mix.
 */
import { CHANNEL_NAME } from "@/lib/hdyhau";

export const MIN_CLICKS = 50;
export const MIN_HOURS = 48;

export interface ChannelStat {
  channel: string;
  posts: number;
  clicks: number;
  likes: number;
  comments: number;
  saves: number;
  shares: number;
  leads: number;
  firstOutAt: Date | null;
  dailyClicks: Record<number, number>;
}

export interface RecommendInput {
  channels: ChannelStat[];
  /** Leads per channel named in their own "how did you hear about us" answer. */
  hdyhau: Record<string, number>;
  /** The point in time the data runs to: now for real data, the last simulated event for sample data. */
  asOf: Date;
  campaignDay: number;
  bestPost: { label: string; format: string; hooks: Record<string, string>; chosenHook: string } | null;
  unusedProof: string[];
}

export interface Action {
  rule: "dark-social" | "fix-landing" | "rewrite-cta" | "pause" | "second-asset";
  channel: string;
  title: string;
  why: string;
  numbers: [string, string][];
}

export interface Evergreen {
  day: number;
  channel: string;
  newHook: string;
  format: string;
  proofPoints: string[];
}

export interface RecommendResult {
  enough: boolean;
  waiting: { channel: string; clicks: number; hours: number }[];
  actions: Action[];
  evergreen: Evergreen | null;
}

const name = (c: string) => CHANNEL_NAME[c] ?? c;
const pct = (n: number) => `${(n * 100).toFixed(n > 0 && n < 0.1 ? 1 : 0)}%`;

export function recommend(input: RecommendInput): RecommendResult {
  const hoursOf = (c: ChannelStat) => (c.firstOutAt ? Math.max(0, (input.asOf.getTime() - c.firstOutAt.getTime()) / 3600000) : 0);
  const eligible = input.channels.filter((c) => c.clicks >= MIN_CLICKS || hoursOf(c) >= MIN_HOURS);
  const waiting = input.channels
    .filter((c) => !eligible.includes(c))
    .map((c) => ({ channel: c.channel, clicks: c.clicks, hours: Math.floor(hoursOf(c)) }));
  const actions: Action[] = [];

  // 1. Leads cite a channel in HDYHAU that has no clicks → dark social → double down
  const tracked = new Set(input.channels.filter((c) => c.clicks > 0).map((c) => c.channel));
  for (const [ch, n] of Object.entries(input.hdyhau).sort((a, b) => b[1] - a[1])) {
    if (n < 2 || tracked.has(ch) || ch === "other") continue;
    actions.push({
      rule: "dark-social",
      channel: ch,
      title: `Double down on ${name(ch)}: it brings leads your links can't see`,
      why: `${n} leads named ${name(ch)} when asked how they heard about you, and no tracked link was posted there. That gap is the dark-social signal (company.md §11). Lean into founder posts and value-first ${ch === "community" ? "community posts, link only where the group allows it" : "posts in that channel"}.`,
      numbers: [
        [`Leads naming ${name(ch)}`, String(n)],
        [`Tracked clicks from ${name(ch)}`, "0"],
      ],
    });
  }

  if (eligible.length) {
    const top = [...eligible].sort((a, b) => b.clicks - a.clicks)[0];

    for (const c of eligible) {
      const conv = c.clicks ? c.leads / c.clicks : 0;
      // 2. Many clicks, few leads → fix the landing page or offer. CTR needs impressions the platforms don't share, so clicks vs the top channel stand in.
      if (c.clicks >= 20 && c.clicks >= top.clicks * 0.25 && conv < 0.02)
        actions.push({
          rule: "fix-landing",
          channel: c.channel,
          title: `Fix the landing page or offer for ${name(c.channel)}; keep the channel`,
          why: `${name(c.channel)} sends plenty of people (${c.clicks} clicks, ${pct(c.clicks / top.clicks)} of the top channel) but few sign up. The post works; what they land on doesn't. CTR needs impressions the platforms don't share, so clicks against the top channel stand in for it.`,
          numbers: [
            ["Clicks", String(c.clicks)],
            ["Leads", String(c.leads)],
            ["Click → lead", pct(conv)],
          ],
        });
      // 3. Few clicks, many comments → hook works, CTA doesn't
      if (c.comments >= Math.max(5, c.clicks) && c.clicks < top.clicks * 0.25)
        actions.push({
          rule: "rewrite-cta",
          channel: c.channel,
          title: `Rewrite the CTA on ${name(c.channel)} and repost it as a carousel`,
          why: `People talk about it (${c.comments} comments) but few click (${c.clicks}). The hook works and the call to action doesn't, so keep the hook, change the ask and repost as a native document.`,
          numbers: [
            ["Comments", String(c.comments)],
            ["Clicks", String(c.clicks)],
          ],
        });
    }

    // 4. Below 25% of the best channel's clicks on two days → pause and reallocate
    const days = [...new Set(eligible.flatMap((c) => Object.keys(c.dailyClicks).map(Number)))].sort((a, b) => a - b);
    for (const c of eligible) {
      if (c === top) continue;
      const lowDays = days.filter((d) => {
        const best = Math.max(...eligible.map((x) => x.dailyClicks[d] ?? 0));
        return best >= 8 && (c.dailyClicks[d] ?? 0) < best * 0.25 && (c.dailyClicks[d] ?? 0) + (c.dailyClicks[d - 1] ?? 0) > 0;
      });
      if (lowDays.length >= 2)
        actions.push({
          rule: "pause",
          channel: c.channel,
          title: `Pause ${name(c.channel)}; put the effort into ${name(top.channel)} with a new angle`,
          why: `${name(c.channel)} stayed under 25% of ${name(top.channel)}'s clicks on ${lowDays.length} days (days ${lowDays.join(", ")}).`,
          numbers: [
            [`${name(c.channel)} clicks`, String(c.clicks)],
            [`${name(top.channel)} clicks`, String(top.clicks)],
            ["Share of top", pct(c.clicks / top.clicks)],
          ],
        });
    }

    // 5. Top channel → make a second asset from the same source
    const byLeads = [...eligible].sort((a, b) => b.leads - a.leads || b.clicks - a.clicks)[0];
    actions.push({
      rule: "second-asset",
      channel: byLeads.channel,
      title: `Make a second asset for ${name(byLeads.channel)}: new hook, same proof`,
      why: `${name(byLeads.channel)} is the top channel, with ${byLeads.leads} leads from ${byLeads.clicks} clicks. Give it another piece from the same source rather than spreading thinner.`,
      numbers: [
        ["Leads", String(byLeads.leads)],
        ["Clicks", String(byLeads.clicks)],
        ["Click → lead", pct(byLeads.clicks ? byLeads.leads / byLeads.clicks : 0)],
      ],
    });
  }

  // 6. Day 7+: evergreen round on the best channel, plus unused proof points as standalone posts
  let evergreen: Evergreen | null = null;
  if (input.campaignDay >= 7 && eligible.length && input.bestPost) {
    const best = [...eligible].sort((a, b) => b.leads - a.leads || b.clicks - a.clicks)[0];
    const other = Object.entries(input.bestPost.hooks).find(([k]) => k !== input.bestPost!.chosenHook);
    const nextFormat: Record<string, string> = {
      "Text post": "Document carousel",
      "Document carousel": "Text post with one chart",
      Email: "Plain-text email with one link",
      "Vertical video, under 60s": "Document carousel",
      "Reel, 9:16": "7-slide carousel",
      "Long-form video": "Vertical clip from the walkthrough",
    };
    evergreen = {
      day: 8,
      channel: best.channel,
      newHook: other?.[1] ?? input.bestPost.hooks[input.bestPost.chosenHook],
      format: nextFormat[input.bestPost.format] ?? "Document carousel",
      proofPoints: input.unusedProof.slice(0, 2),
    };
  }

  const order: Action["rule"][] = ["dark-social", "fix-landing", "rewrite-cta", "pause", "second-asset"];
  actions.sort((a, b) => order.indexOf(a.rule) - order.indexOf(b.rule));
  return { enough: eligible.length > 0, waiting, actions, evergreen };
}
