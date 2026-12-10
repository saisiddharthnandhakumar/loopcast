"use server";

import { and, eq, inArray, max } from "drizzle-orm";
import { refresh, revalidatePath } from "next/cache";
import type { ChannelKey } from "@/lib/brand/knowledge";
import { getActiveCampaign } from "@/lib/campaign";
import { db, schema } from "@/lib/db";
import { IST, weekAnchor, zonedTime } from "@/lib/engine/scheduler";
import { simulateDay } from "@/lib/engine/simulate";
import { classifyHdyhau } from "@/lib/hdyhau";
import type { ActionResult } from "./post-actions";

/** Roles and company shapes from icp.md, so sample leads read like the audience without naming anyone. */
const ROLES = ["Head of content", "Content marketing manager", "GTM engineer", "Agency founder", "Demand gen lead", "Founder", "Creator"];
const COMPANIES = ["B2B SaaS, Series A", "Agency, 12 people", "B2B SaaS, seed", "Dev tools, Series B", "Consultancy, 8 people", "B2B SaaS, 60 people"];

function done(): ActionResult {
  revalidatePath("/results");
  refresh();
  return { ok: true };
}

/** Add one more simulated campaign day of clicks, engagement and leads, all stored as Sample data. */
export async function simulateNextDay(): Promise<ActionResult> {
  const r = await addSampleDays(1);
  return r.ok ? done() : r;
}

/** Simulate `count` campaign days in one pass: one read, one write per table. Used by Simulate day and Load demo. */
export async function addSampleDays(count: number): Promise<ActionResult> {
  try {
    const campaign = await getActiveCampaign();
    if (!campaign) return { ok: false, error: "No active campaign." };
    const c = campaign.content;
    const posts = await db
      .select({ post: schema.post, item: schema.planItem, link: schema.link, slot: schema.scheduleSlot })
      .from(schema.post)
      .innerJoin(schema.planItem, eq(schema.post.planItemId, schema.planItem.id))
      .innerJoin(schema.link, eq(schema.link.postId, schema.post.id))
      .innerJoin(schema.scheduleSlot, eq(schema.scheduleSlot.postId, schema.post.id))
      .where(and(eq(schema.post.contentId, c.id), inArray(schema.post.status, ["scheduled", "simulated_published"])));
    if (!posts.length) return { ok: false, error: "Schedule at least one approved post first; only posts on the calendar get simulated events." };

    const anchor = weekAnchor(c.createdAt);
    const anchorStart = zonedTime(anchor, 0, 0, IST).getTime();
    const codes = posts.map((p) => p.link.code);
    const [[lc], [ll], n0] = await Promise.all([
      db.select({ m: max(schema.click.ts) }).from(schema.click).where(and(inArray(schema.click.code, codes), eq(schema.click.origin, "sample"))),
      db.select({ m: max(schema.lead.ts) }).from(schema.lead).where(and(eq(schema.lead.contentId, c.id), eq(schema.lead.origin, "sample"))),
      db.$count(schema.lead, and(eq(schema.lead.contentId, c.id), eq(schema.lead.origin, "sample"))),
    ]);
    const last = [lc?.m, ll?.m].filter(Boolean).map((d) => d!.getTime()).sort((a, b) => b - a)[0];
    const first = last ? Math.floor((last - anchorStart) / 86400000) + 2 : 1;
    if (first > 10) return { ok: false, error: "The simulation stops after day 10. Clear the sample data to start again." };

    const input = posts.map((p) => ({ postId: p.post.id, code: p.link.code, channel: p.item.channelKey as ChannelKey, utmSource: p.link.utmSource, slotDay: p.slot.day, slotAt: p.slot.at }));
    const days = Array.from({ length: Math.min(count, 11 - first) }, (_, i) => simulateDay(input, first + i, anchor));
    const clicks = days.flatMap((d) => d.clicks);
    const eng = days.flatMap((d) => d.engagement).filter((e) => e.likes + e.comments + e.saves + e.shares > 0);
    const leads = days.flatMap((d) => d.leads);
    const writes: Promise<unknown>[] = [];
    if (clicks.length) writes.push(db.insert(schema.click).values(clicks.map((x) => ({ code: x.code, ts: x.ts, origin: "sample" as const, referrer: null, ua: "sample" }))));
    if (eng.length) writes.push(db.insert(schema.engagement).values(eng.map((e) => ({ postId: e.postId, likes: e.likes, comments: e.comments, saves: e.saves, shares: e.shares, origin: "sample" as const, enteredAt: e.ts }))));
    if (leads.length)
      writes.push(db.insert(schema.lead).values(
        leads.map((l, i) => ({
          contentId: c.id,
          code: l.code,
          ts: l.ts,
          name: `Sample lead ${n0 + i + 1} · ${ROLES[(n0 + i) % ROLES.length]}`,
          // .invalid is reserved and can never be a real address (RFC 2606)
          email: `sample-${n0 + i + 1}@loopcast.invalid`,
          company: COMPANIES[(n0 + i * 3) % COMPANIES.length],
          hdyhau: l.hdyhau,
          hdyhauChannel: classifyHdyhau(l.hdyhau),
          source: l.source,
          origin: "sample" as const,
        })),
      ));
    await Promise.all(writes);
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Couldn't simulate events. Try again." };
  }
  return { ok: true };
}

/** Remove every Sample-data event for the active campaign. Real clicks, leads and manual entries stay. */
export async function clearSample(): Promise<ActionResult> {
  try {
    const campaign = await getActiveCampaign();
    if (!campaign) return { ok: false, error: "No active campaign." };
    const c = campaign.content;
    const links = await db.select({ code: schema.link.code, postId: schema.link.postId }).from(schema.link).innerJoin(schema.post, eq(schema.post.id, schema.link.postId)).where(eq(schema.post.contentId, c.id));
    if (links.length) {
      await db.delete(schema.click).where(and(inArray(schema.click.code, links.map((l) => l.code)), eq(schema.click.origin, "sample")));
      await db.delete(schema.engagement).where(and(inArray(schema.engagement.postId, links.map((l) => l.postId)), eq(schema.engagement.origin, "sample")));
    }
    await db.delete(schema.lead).where(and(eq(schema.lead.contentId, c.id), eq(schema.lead.origin, "sample")));
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Couldn't clear the sample data." };
  }
  return done();
}

/** Likes, comments, saves and shares typed in from the platform, shown as "Manually entered". */
export async function addEngagement(postId: string, v: { likes: number; comments: number; saves: number; shares: number }): Promise<ActionResult> {
  const clean = Object.fromEntries(Object.entries(v).map(([k, n]) => [k, Math.max(0, Math.min(1_000_000, Math.floor(Number(n) || 0)))])) as typeof v;
  if (!Object.values(clean).some((n) => n > 0)) return { ok: false, error: "Enter at least one number." };
  try {
    const [p] = await db.select({ status: schema.post.status }).from(schema.post).where(eq(schema.post.id, postId));
    if (!p || p.status !== "simulated_published") return { ok: false, error: "Engagement can only be entered for a published post." };
    await db.insert(schema.engagement).values({ postId, ...clean, origin: "manual" });
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Couldn't save the numbers." };
  }
  return done();
}
