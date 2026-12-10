"use server";

import { and, eq } from "drizzle-orm";
import { refresh, revalidatePath } from "next/cache";
import { CHANNELS, type ChannelKey, type IcpId } from "@/lib/brand/knowledge";
import { getActiveCampaign, utmContents } from "@/lib/campaign";
import { db, schema } from "@/lib/db";
import { generate, isEngineError } from "@/lib/engine/generate";
import type { Campaign } from "@/lib/engine/types";
import { blockingIssues, checkPost, type HookKey, type PostChecks } from "@/lib/engine/writer";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

async function active() {
  const campaign = await getActiveCampaign();
  if (!campaign?.content.understanding) throw new Error("No active campaign");
  const c = campaign.content;
  const eng: Campaign = {
    objective: c.objective,
    useCase: c.useCase,
    lanes: c.lanes,
    primaryIcp: c.primaryIcp as IcpId,
    landingUrl: `/a/${c.slug}`,
    campaignSlug: c.slug,
  };
  return { campaign, eng, source: { title: c.title, body: c.body }, understanding: c.understanding! };
}

function done(): ActionResult {
  revalidatePath("/", "layout");
  refresh();
  return { ok: true };
}

/** Write a draft for every selected plan item that has none yet (core trio first: plan order). */
export async function writePosts(): Promise<ActionResult> {
  try {
    const { campaign, eng, source, understanding } = await active();
    const existing = new Set(
      (await db.select({ id: schema.post.planItemId }).from(schema.post).where(eq(schema.post.contentId, campaign.content.id))).map((r) => r.id),
    );
    const todo = campaign.plan.filter((p) => p.selected && !existing.has(p.id));
    const count = campaign.plan.filter((p) => p.selected).length;
    const rows = [];
    for (const p of todo) {
      const res = await generate({
        kind: "post",
        source,
        campaign: eng,
        understanding,
        item: { lane: p.lane, icpId: p.icpId as IcpId, channel: p.channelKey as ChannelKey },
        variant: 0,
        postCount: count,
      });
      if (isEngineError(res)) return { ok: false, error: res.ask };
      const d = res.draft;
      rows.push({
        contentId: campaign.content.id,
        planItemId: p.id,
        lane: p.lane,
        icpId: p.icpId,
        platform: p.platform,
        format: p.format,
        hooks: d.hooks,
        chosenHook: d.chosen_hook,
        body: d.body,
        scriptOrSlides: d.script_or_slides,
        cta: d.cta,
        linkPlacement: d.link_placement,
        hashtags: d.hashtags,
        checks: res.checks as unknown as Record<string, unknown>,
      });
    }
    if (rows.length) await db.insert(schema.post).values(rows);
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Couldn't write the posts. Check the database connection and try again." };
  }
  return done();
}

export interface PostEdit {
  hooks: Record<HookKey, string>;
  chosenHook: HookKey;
  body: string;
  scriptOrSlides: string[];
  cta: string;
  hashtags: string[];
}

/** Save a human edit. Edited text needs a fresh approval, so the post goes back to review. */
export async function savePost(id: string, edit: PostEdit): Promise<ActionResult> {
  try {
    const [row] = await db
      .select({ post: schema.post, item: schema.planItem, content: schema.content })
      .from(schema.post)
      .innerJoin(schema.planItem, eq(schema.post.planItemId, schema.planItem.id))
      .innerJoin(schema.content, eq(schema.post.contentId, schema.content.id))
      .where(eq(schema.post.id, id));
    if (!row) return { ok: false, error: "That post no longer exists." };
    if (row.post.status === "simulated_published") return { ok: false, error: "Published posts can't be edited." };
    const clean: PostEdit = {
      hooks: { A: edit.hooks.A.trim(), B: edit.hooks.B.trim(), C: edit.hooks.C.trim() },
      chosenHook: (["A", "B", "C"] as const).includes(edit.chosenHook) ? edit.chosenHook : "A",
      body: edit.body.trim(),
      scriptOrSlides: edit.scriptOrSlides.map((s) => s.trim()).filter(Boolean),
      cta: edit.cta.trim(),
      hashtags: edit.hashtags.map((h) => h.replace(/^#/, "").trim()).filter(Boolean),
    };
    if (!clean.body || !clean.hooks[clean.chosenHook]) return { ok: false, error: "The post needs a hook and a body." };
    await db.delete(schema.scheduleSlot).where(eq(schema.scheduleSlot.postId, id));
    const checks = checkPost(row.item.channelKey as ChannelKey, { ...clean, chosen_hook: clean.chosenHook, script_or_slides: clean.scriptOrSlides }, row.content.body);
    await db
      .update(schema.post)
      .set({ ...clean, checks: checks as unknown as Record<string, unknown>, status: "pending_approval", rejectReason: null, updatedAt: new Date() })
      .where(eq(schema.post.id, id));
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Couldn't save the edit. Try again." };
  }
  return done();
}

/** A different take on the same audience × platform: new hooks and angle, back to review. */
export async function regeneratePost(id: string): Promise<ActionResult> {
  try {
    const { campaign, eng, source, understanding } = await active();
    const [row] = await db
      .select({ post: schema.post, item: schema.planItem })
      .from(schema.post)
      .innerJoin(schema.planItem, eq(schema.post.planItemId, schema.planItem.id))
      .where(and(eq(schema.post.id, id), eq(schema.post.contentId, campaign.content.id)));
    if (!row) return { ok: false, error: "That post no longer exists." };
    if (row.post.status === "simulated_published") return { ok: false, error: "Published posts can't be regenerated." };
    const res = await generate({
      kind: "post",
      source,
      campaign: eng,
      understanding,
      item: { lane: row.item.lane, icpId: row.item.icpId as IcpId, channel: row.item.channelKey as ChannelKey },
      variant: row.post.version,
      postCount: campaign.plan.filter((p) => p.selected).length,
    });
    if (isEngineError(res)) return { ok: false, error: res.ask };
    const d = res.draft;
    await db.delete(schema.scheduleSlot).where(eq(schema.scheduleSlot.postId, id));
    await db
      .update(schema.post)
      .set({
        hooks: d.hooks,
        chosenHook: d.chosen_hook,
        body: d.body,
        scriptOrSlides: d.script_or_slides,
        cta: d.cta,
        hashtags: d.hashtags,
        checks: res.checks as unknown as Record<string, unknown>,
        status: "pending_approval",
        rejectReason: null,
        version: row.post.version + 1,
        updatedAt: new Date(),
      })
      .where(eq(schema.post.id, id));
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Couldn't regenerate the post. Try again." };
  }
  return done();
}

function code() {
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(7)), (b) => abc[b % abc.length]).join("");
}

/**
 * Human approval: the only way a post moves on. Hard self-check failures block it, and the
 * post's tracked link (company.md §10 UTM scheme) is minted here, never before.
 */
export async function approvePost(id: string): Promise<ActionResult> {
  try {
    const { campaign } = await active();
    const [row] = await db
      .select({ post: schema.post, item: schema.planItem })
      .from(schema.post)
      .innerJoin(schema.planItem, eq(schema.post.planItemId, schema.planItem.id))
      .where(and(eq(schema.post.id, id), eq(schema.post.contentId, campaign.content.id)));
    if (!row) return { ok: false, error: "That post no longer exists." };
    if (row.post.status !== "pending_approval" && row.post.status !== "rejected")
      return { ok: false, error: "This post is already approved." };
    const issues = blockingIssues(row.post.checks as unknown as PostChecks);
    if (issues.length) return { ok: false, error: `Fix this before approving: ${issues[0]}` };

    const spec = CHANNELS[row.item.channelKey as ChannelKey];
    const utmContent = utmContents(campaign.plan).get(row.item.id)!;
    const slug = campaign.content.slug;
    const params = new URLSearchParams({
      utm_source: spec.utmSource,
      utm_medium: spec.utmMedium,
      utm_campaign: slug,
      utm_content: utmContent,
    });
    const [existing] = await db.select().from(schema.link).where(eq(schema.link.postId, id));
    if (!existing)
      await db.insert(schema.link).values({
        code: code(),
        postId: id,
        destination: `/a/${slug}`,
        utmSource: spec.utmSource,
        utmMedium: spec.utmMedium,
        utmCampaign: slug,
        utmContent,
        url: `/a/${slug}?${params}`,
      });
    await db.update(schema.post).set({ status: "approved", rejectReason: null, updatedAt: new Date() }).where(eq(schema.post.id, id));
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Couldn't approve the post. Try again." };
  }
  return done();
}

export async function rejectPost(id: string, reason: string): Promise<ActionResult> {
  try {
    const [row] = await db.select({ status: schema.post.status }).from(schema.post).where(eq(schema.post.id, id));
    if (!row) return { ok: false, error: "That post no longer exists." };
    if (row.status === "simulated_published") return { ok: false, error: "Published posts can't be rejected." };
    await db.delete(schema.scheduleSlot).where(eq(schema.scheduleSlot.postId, id));
    await db
      .update(schema.post)
      .set({ status: "rejected", rejectReason: reason.trim().slice(0, 300) || null, updatedAt: new Date() })
      .where(eq(schema.post.id, id));
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Couldn't reject the post. Try again." };
  }
  return done();
}

/** Undo an approval before it is scheduled; the post goes back to review. */
export async function reopenPost(id: string): Promise<ActionResult> {
  try {
    const [row] = await db.select({ status: schema.post.status }).from(schema.post).where(eq(schema.post.id, id));
    if (!row) return { ok: false, error: "That post no longer exists." };
    if (row.status === "simulated_published") return { ok: false, error: "Published posts can't be reopened." };
    await db.delete(schema.scheduleSlot).where(eq(schema.scheduleSlot.postId, id));
    await db.update(schema.post).set({ status: "pending_approval", updatedAt: new Date() }).where(eq(schema.post.id, id));
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Couldn't move the post back to review." };
  }
  return done();
}
