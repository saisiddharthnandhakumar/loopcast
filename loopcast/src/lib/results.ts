import "server-only";
import { and, count, eq, inArray, max } from "drizzle-orm";
import { CHANNELS, FORMAT_LABEL, type ChannelKey } from "@/lib/brand/knowledge";
import { db, schema } from "@/lib/db";
import type { Origin } from "@/lib/db/schema";
import { generate, isEngineError } from "@/lib/engine/generate";
import type { ChannelStat, RecommendResult } from "@/lib/engine/recommend";
import { IST, weekAnchor, zonedTime } from "@/lib/engine/scheduler";

export type View = "real" | "sample";
const ORIGINS: Record<View, Origin[]> = { real: ["real", "manual"], sample: ["sample"] };
const DAY = 86400000;

/** Everything the Results page shows for one view. Real and sample are loaded separately and never summed. */
export async function loadResults(content: typeof schema.content.$inferSelect, view: View) {
  const contentId = content.id;
  const posts = await db
    .select({ post: schema.post, item: schema.planItem, link: schema.link, slot: schema.scheduleSlot })
    .from(schema.post)
    .innerJoin(schema.planItem, eq(schema.post.planItemId, schema.planItem.id))
    .innerJoin(schema.link, eq(schema.link.postId, schema.post.id))
    .leftJoin(schema.scheduleSlot, eq(schema.scheduleSlot.postId, schema.post.id))
    .where(eq(schema.post.contentId, contentId))
    .orderBy(schema.planItem.position);
  const codes = posts.map((p) => p.link.code);
  const origins = ORIGINS[view];
  const [clicks, engagement, leads] = await Promise.all([
    codes.length ? db.select().from(schema.click).where(and(inArray(schema.click.code, codes), inArray(schema.click.origin, origins))) : [],
    posts.length
      ? db.select().from(schema.engagement).where(and(inArray(schema.engagement.postId, posts.map((p) => p.post.id)), inArray(schema.engagement.origin, origins)))
      : [],
    db.select().from(schema.lead).where(and(eq(schema.lead.contentId, contentId), inArray(schema.lead.origin, origins))),
  ]);

  const anchor = weekAnchor(content.createdAt);
  const anchorStart = zonedTime(anchor, 0, 0, IST).getTime();
  const dayOf = (d: Date) => Math.floor((d.getTime() - anchorStart) / DAY) + 1;
  const postByCode = new Map(posts.map((p) => [p.link.code, p]));

  // per post
  const perPost = posts.map((p) => {
    const c = clicks.filter((x) => x.code === p.link.code);
    const e = engagement.filter((x) => x.postId === p.post.id);
    const sum = (k: "likes" | "comments" | "saves" | "shares") => e.reduce((a, x) => a + (x[k] ?? 0), 0);
    return {
      postId: p.post.id,
      label: CHANNELS[p.item.channelKey as ChannelKey].label,
      channelKey: p.item.channelKey as ChannelKey,
      icpId: p.post.icpId,
      source: p.link.utmSource,
      code: p.link.code,
      utmContent: p.link.utmContent,
      status: p.post.status,
      clicks: c.length,
      likes: sum("likes"),
      comments: sum("comments"),
      saves: sum("saves"),
      shares: sum("shares"),
      manual: e.some((x) => x.origin === "manual"),
      leads: leads.filter((l) => l.code === p.link.code).length,
      format: FORMAT_LABEL[p.post.format] ?? p.post.format,
      hooks: p.post.hooks as Record<string, string>,
      chosenHook: p.post.chosenHook,
      outAt: p.slot?.publishedAt ?? (view === "sample" ? p.slot?.at ?? null : null),
    };
  });

  // per channel (utm_source)
  const channelKeys = [...new Set(perPost.map((p) => p.source))];
  const channels: ChannelStat[] = channelKeys.map((ch) => {
    const ps = perPost.filter((p) => p.source === ch);
    const chClicks = clicks.filter((c) => postByCode.get(c.code)?.link.utmSource === ch);
    const daily: Record<number, number> = {};
    for (const c of chClicks) daily[dayOf(c.ts)] = (daily[dayOf(c.ts)] ?? 0) + 1;
    const outs = ps.map((p) => p.outAt).filter((d): d is Date => Boolean(d));
    const first = [...outs, ...chClicks.map((c) => c.ts)].sort((a, b) => a.getTime() - b.getTime())[0] ?? null;
    return {
      channel: ch,
      posts: ps.length,
      clicks: ps.reduce((a, p) => a + p.clicks, 0),
      likes: ps.reduce((a, p) => a + p.likes, 0),
      comments: ps.reduce((a, p) => a + p.comments, 0),
      saves: ps.reduce((a, p) => a + p.saves, 0),
      shares: ps.reduce((a, p) => a + p.shares, 0),
      leads: ps.reduce((a, p) => a + p.leads, 0),
      firstOutAt: first,
      dailyClicks: daily,
    };
  });

  const hdyhau: Record<string, number> = {};
  for (const l of leads) hdyhau[l.hdyhauChannel ?? "other"] = (hdyhau[l.hdyhauChannel ?? "other"] ?? 0) + 1;
  const mismatched = leads.filter((l) => (l.hdyhauChannel ?? "other") !== (l.source ?? "direct")).length;

  const lastEvent = [...clicks.map((c) => c.ts), ...leads.map((l) => l.ts), ...engagement.map((e) => e.enteredAt)].sort((a, b) => b.getTime() - a.getTime())[0];
  const asOf = view === "real" ? new Date() : lastEvent ?? new Date(anchorStart);
  const campaignDay = Math.max(0, dayOf(asOf));

  const proof = content.understanding?.proof_points ?? [];
  const allText = posts.map((p) => `${p.post.body}\n${(p.post.scriptOrSlides as string[]).join("\n")}`).join("\n");
  const unusedProof = proof.filter((pp) => !allText.includes(pp.slice(pp.indexOf(":") > 0 && pp.indexOf(":") < 60 ? pp.indexOf(":") + 2 : 0).slice(0, 40)));

  const topPost = [...perPost].sort((a, b) => b.leads - a.leads || b.clicks - a.clicks)[0];
  const rec = await generate({
    kind: "recommend",
    input: {
      channels,
      hdyhau,
      asOf,
      campaignDay,
      bestPost: topPost ? { label: topPost.label, format: topPost.format, hooks: topPost.hooks, chosenHook: topPost.chosenHook } : null,
      unusedProof,
    },
  });

  return {
    content,
    perPost,
    channels,
    leads: leads.sort((a, b) => b.ts.getTime() - a.ts.getTime()).map((l) => ({ ...l, post: l.code ? postByCode.get(l.code) : undefined })),
    totals: {
      clicks: clicks.length,
      engagement: perPost.reduce((a, p) => a + p.likes + p.comments + p.saves + p.shares, 0),
      leads: leads.length,
      mismatched,
    },
    hdyhau,
    asOf,
    campaignDay,
    recommendation: (isEngineError(rec) ? null : rec) as RecommendResult | null,
  };
}

/** Cheap counts for the view switch, and which simulated day comes next. */
export async function loadCounts(content: { id: string; createdAt: Date }) {
  const contentId = content.id;
  const codes = (
    await db.select({ code: schema.link.code }).from(schema.link).innerJoin(schema.post, eq(schema.post.id, schema.link.postId)).where(eq(schema.post.contentId, contentId))
  ).map((l) => l.code);
  if (!codes.length) return { hasLinks: false, sampleClicks: 0, sampleLeads: 0, realClicks: 0, realLeads: 0, nextDay: 1 };
  const byOrigin = (o: Origin[]) =>
    Promise.all([
      db.select({ n: count(), m: max(schema.click.ts) }).from(schema.click).where(and(inArray(schema.click.code, codes), inArray(schema.click.origin, o))),
      db.select({ n: count(), m: max(schema.lead.ts) }).from(schema.lead).where(and(eq(schema.lead.contentId, contentId), inArray(schema.lead.origin, o))),
    ]);
  const [[[sc], [sl]], [[rc], [rl]]] = await Promise.all([byOrigin(["sample"]), byOrigin(["real", "manual"])]);
  const last = [sc.m, sl.m].filter((d): d is Date => Boolean(d)).map((d) => d.getTime()).sort((a, b) => b - a)[0];
  const anchorStart = zonedTime(weekAnchor(content.createdAt), 0, 0, IST).getTime();
  return {
    hasLinks: true,
    sampleClicks: sc.n,
    sampleLeads: sl.n,
    realClicks: rc.n,
    realLeads: rl.n,
    nextDay: last ? Math.floor((last - anchorStart) / DAY) + 2 : 1,
  };
}

export type Results = Awaited<ReturnType<typeof loadResults>>;
