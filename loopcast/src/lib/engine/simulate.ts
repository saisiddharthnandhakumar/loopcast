/**
 * Event simulator for the demo. Everything it makes is stored with origin "sample" and shown
 * under "Sample data", never added to real numbers. One call = one more campaign day, as if every
 * scheduled post had gone out at its slot. The rates below are invented for the demo, not benchmarks.
 */
import type { ChannelKey } from "@/lib/brand/knowledge";
import { IST, addDays, zonedTime } from "./scheduler";

export interface SimPost {
  postId: string;
  code: string;
  channel: ChannelKey;
  utmSource: string;
  slotDay: number;
  slotAt: Date;
}

/** Sample-only daily clicks on the day a post goes out, and how many clicks become leads. */
const SHAPE: Partial<Record<ChannelKey, { clicks: number; lead: number; likes: number; comments: number; saves: number; shares: number }>> = {
  "linkedin-post": { clicks: 16, lead: 0.09, likes: 3.2, comments: 0.35, saves: 0.1, shares: 0.12 },
  "linkedin-carousel": { clicks: 19, lead: 0.07, likes: 2.6, comments: 0.25, saves: 0.6, shares: 0.25 },
  "linkedin-video": { clicks: 5, lead: 0.05, likes: 4, comments: 1.6, saves: 0.1, shares: 0.15 },
  newsletter: { clicks: 22, lead: 0.012, likes: 0, comments: 0, saves: 0, shares: 0.05 },
  "instagram-reel": { clicks: 4, lead: 0.06, likes: 9, comments: 0.8, saves: 1.2, shares: 0.6 },
  "youtube-short": { clicks: 4, lead: 0.04, likes: 6, comments: 0.4, saves: 0, shares: 0.2 },
  "youtube-long": { clicks: 3, lead: 0.08, likes: 3, comments: 0.6, saves: 0, shares: 0.1 },
};
const DECAY = [1, 0.6, 0.3, 0.15, 0.08, 0.05];

function rng(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Round an expected count up or down at random, so small rates still produce events over a week. */
const draw = (expected: number, r: () => number) => Math.floor(expected) + (r() < expected % 1 ? 1 : 0);

const HDYHAU: Record<string, string[]> = {
  linkedin: ["A LinkedIn post about tracking every lead", "Saw the carousel on LinkedIn", "LinkedIn"],
  newsletter: ["Your newsletter", "The email you sent"],
  youtube: ["A YouTube video", "YouTube Shorts"],
  instagram: ["An Instagram reel"],
};
const DARK = ["Someone shared it in a Slack group for B2B marketers", "A colleague forwarded it to me", "Reddit thread in r/SaaS", "Slack community post"];

export interface SimResult {
  clicks: { code: string; ts: Date }[];
  engagement: { postId: string; likes: number; comments: number; saves: number; shares: number; ts: Date }[];
  leads: { code: string | null; ts: Date; hdyhau: string; source: string | null }[];
}

export function simulateDay(posts: SimPost[], day: number, anchor: string): SimResult {
  const out: SimResult = { clicks: [], engagement: [], leads: [] };
  const dayStart = zonedTime(addDays(anchor, day - 1), 0, 0, IST).getTime();
  const at = (r: () => number, floor: number) => new Date(Math.max(floor, dayStart + Math.floor(r() * 24 * 3600000)));

  for (const p of posts) {
    const age = day - p.slotDay;
    if (age < 0) continue;
    const shape = SHAPE[p.channel];
    if (!shape) continue;
    const r = rng(`${p.postId}:${day}`);
    const k = DECAY[Math.min(age, DECAY.length - 1)];
    const floor = age === 0 ? p.slotAt.getTime() : dayStart;
    const n = draw(shape.clicks * k * (0.8 + r() * 0.4), r);
    for (let i = 0; i < n; i++) out.clicks.push({ code: p.code, ts: at(r, floor) });
    out.engagement.push({
      postId: p.postId,
      likes: draw(n * shape.likes, r),
      comments: draw(n * shape.comments, r),
      saves: draw(n * shape.saves, r),
      shares: draw(n * shape.shares, r),
      ts: at(r, floor),
    });
    const leads = draw(n * shape.lead, r);
    for (let i = 0; i < leads; i++) {
      // about one in four tracked leads names a different place than the link they clicked
      const answer = r() < 0.25 ? DARK[Math.floor(r() * DARK.length)] : HDYHAU[p.utmSource]?.[Math.floor(r() * (HDYHAU[p.utmSource]?.length ?? 1))] ?? p.utmSource;
      out.leads.push({ code: p.code, ts: at(r, floor), hdyhau: answer, source: p.utmSource });
    }
  }
  // dark social: from day 3, people arrive with no tracked link and name a channel we never posted a link in
  if (day >= 3) {
    const r = rng(`dark:${day}`);
    const n = draw(1.3, r);
    for (let i = 0; i < n; i++) out.leads.push({ code: null, ts: at(r, dayStart), hdyhau: DARK[(day + i) % 2 === 0 ? 0 : 3], source: null });
  }
  return out;
}
