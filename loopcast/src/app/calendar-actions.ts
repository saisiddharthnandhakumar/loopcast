"use server";

import { and, eq, inArray } from "drizzle-orm";
import { refresh, revalidatePath } from "next/cache";
import type { ChannelKey, IcpId } from "@/lib/brand/knowledge";
import { getActiveCampaign } from "@/lib/campaign";
import { db, schema } from "@/lib/db";
import { generate, isEngineError } from "@/lib/engine/generate";
import { IST, addDays, weekAnchor, zonedTime } from "@/lib/engine/scheduler";
import type { Campaign } from "@/lib/engine/types";
import type { ActionResult } from "./post-actions";

function done(): ActionResult {
  revalidatePath("/", "layout");
  refresh();
  return { ok: true };
}

async function approvedRows(contentId: string) {
  return db
    .select({ post: schema.post, item: schema.planItem, slot: schema.scheduleSlot })
    .from(schema.post)
    .innerJoin(schema.planItem, eq(schema.post.planItemId, schema.planItem.id))
    .leftJoin(schema.scheduleSlot, eq(schema.scheduleSlot.postId, schema.post.id))
    .where(and(eq(schema.post.contentId, contentId), inArray(schema.post.status, ["approved", "scheduled", "simulated_published"])))
    .orderBy(schema.planItem.position);
}

/** Put approved posts on the calendar at the engine's suggested slots. Only approved posts qualify. */
export async function scheduleSuggested(postIds?: string[]): Promise<ActionResult> {
  try {
    const campaign = await getActiveCampaign();
    if (!campaign) return { ok: false, error: "No active campaign." };
    const c = campaign.content;
    const rows = await approvedRows(c.id);
    const todo = rows.filter((r) => r.post.status === "approved" && !r.slot && (!postIds || postIds.includes(r.post.id)));
    if (!todo.length) return { ok: false, error: "Only approved posts can be scheduled, and none are waiting." };
    const eng: Campaign = { objective: c.objective, useCase: c.useCase, lanes: c.lanes, primaryIcp: c.primaryIcp as IcpId, landingUrl: `/a/${c.slug}`, campaignSlug: c.slug };
    const res = await generate({
      kind: "schedule",
      campaign: eng,
      anchor: weekAnchor(c.createdAt),
      items: todo.map((r) => ({ postId: r.post.id, lane: r.item.lane, icpId: r.item.icpId as IcpId, channel: r.item.channelKey as ChannelKey, coreTrio: r.item.coreTrio })),
      taken: rows.filter((r) => r.slot).map((r) => ({ day: r.slot!.day, channel: r.item.channelKey, at: r.slot!.at })),
    });
    if (isEngineError(res)) return { ok: false, error: res.ask };
    await db
      .insert(schema.scheduleSlot)
      .values(res.calendar.map((s) => ({ postId: s.post_id, day: s.day, at: new Date(s.at), suggestedAt: new Date(s.at), audienceTz: s.audience_tz, reason: s.reason })))
      .onConflictDoNothing();
    await db
      .update(schema.post)
      .set({ status: "scheduled", updatedAt: new Date() })
      .where(and(inArray(schema.post.id, res.calendar.map((s) => s.post_id)), eq(schema.post.status, "approved")));
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Couldn't schedule the posts. Try again." };
  }
  return done();
}

/** Move a scheduled post to another day of the week and another IST time. */
export async function movePost(postId: string, day: number, timeIst: string): Promise<ActionResult> {
  const m = timeIst.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!Number.isInteger(day) || day < 1 || day > 7 || !m) return { ok: false, error: "Pick a day from 1 to 7 and a time like 09:30." };
  try {
    const campaign = await getActiveCampaign();
    if (!campaign) return { ok: false, error: "No active campaign." };
    const [row] = await db
      .select({ post: schema.post, slot: schema.scheduleSlot })
      .from(schema.post)
      .innerJoin(schema.scheduleSlot, eq(schema.scheduleSlot.postId, schema.post.id))
      .where(and(eq(schema.post.id, postId), eq(schema.post.contentId, campaign.content.id)));
    if (!row) return { ok: false, error: "That post isn't on the calendar." };
    if (row.post.status === "simulated_published") return { ok: false, error: "This post has already gone out (simulated), so it can't move." };
    const at = zonedTime(addDays(weekAnchor(campaign.content.createdAt), day - 1), +m[1], +m[2], IST);
    await db.update(schema.scheduleSlot).set({ day, at }).where(eq(schema.scheduleSlot.postId, postId));
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Couldn't move the post. Try again." };
  }
  return done();
}

/** Move a post to another day, keeping its time of day. Used by drag and drop. */
export async function movePostToDay(postId: string, day: number): Promise<ActionResult> {
  const [slot] = await db.select().from(schema.scheduleSlot).where(eq(schema.scheduleSlot.postId, postId));
  if (!slot) return { ok: false, error: "That post isn't on the calendar." };
  const t = new Intl.DateTimeFormat("en-GB", { timeZone: IST, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(slot.at);
  return movePost(postId, day, t);
}

export async function resetToSuggested(postId: string): Promise<ActionResult> {
  try {
    const [slot] = await db.select().from(schema.scheduleSlot).where(eq(schema.scheduleSlot.postId, postId));
    if (!slot || slot.publishedAt) return { ok: false, error: "Nothing to reset." };
    const campaign = await getActiveCampaign();
    const anchor = weekAnchor(campaign!.content.createdAt);
    // the suggested day is the IST/audience day it was planned on; recover it from the suggested instant
    let day = 1;
    for (let d = 1; d <= 8; d++) if (zonedTime(addDays(anchor, d - 1), 0, 0, slot.audienceTz) <= slot.suggestedAt) day = d;
    await db.update(schema.scheduleSlot).set({ at: slot.suggestedAt, day: Math.min(7, day) }).where(eq(schema.scheduleSlot.postId, postId));
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Couldn't reset the slot." };
  }
  return done();
}

export async function unschedulePost(postId: string): Promise<ActionResult> {
  try {
    const [row] = await db.select({ status: schema.post.status }).from(schema.post).where(eq(schema.post.id, postId));
    if (!row || row.status !== "scheduled") return { ok: false, error: "Only a scheduled post can come off the calendar." };
    await db.delete(schema.scheduleSlot).where(eq(schema.scheduleSlot.postId, postId));
    await db.update(schema.post).set({ status: "approved", updatedAt: new Date() }).where(eq(schema.post.id, postId));
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Couldn't remove the post from the calendar." };
  }
  return done();
}

/**
 * "Publish" never calls a platform. It records a simulated publish: status becomes
 * simulated_published and the slot gets a timestamp. Only scheduled (so approved) posts qualify.
 */
export async function publishSimulated(postId: string): Promise<ActionResult> {
  try {
    const [row] = await db.select({ status: schema.post.status }).from(schema.post).where(eq(schema.post.id, postId));
    if (!row || row.status !== "scheduled") return { ok: false, error: "Only an approved, scheduled post can be published." };
    await db.update(schema.scheduleSlot).set({ publishedAt: new Date() }).where(eq(schema.scheduleSlot.postId, postId));
    await db.update(schema.post).set({ status: "simulated_published", updatedAt: new Date() }).where(eq(schema.post.id, postId));
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Couldn't record the simulated publish." };
  }
  return done();
}

