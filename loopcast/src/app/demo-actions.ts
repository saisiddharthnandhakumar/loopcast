"use server";

import { asc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getActiveCampaign } from "@/lib/campaign";
import { db, schema } from "@/lib/db";
import { SAMPLE_ARTICLE } from "@/lib/engine/sample";
import { planCampaign } from "@/lib/plan-campaign";
import { publishSimulated, scheduleSuggested } from "./calendar-actions";
import { approvePost, writePosts, type ActionResult } from "./post-actions";
import { addSampleDays } from "./results-actions";

const DEMO_DAYS = 8;

/**
 * One click to a full demo campaign: the sample article, its channel plan and drafts, approvals
 * (made by the person who clicked, and one post left waiting so the approval gate can be shown),
 * the suggested schedule, one simulated publish and eight days of Sample data.
 */
export async function loadDemo(): Promise<ActionResult> {
  try {
    const planned = await planCampaign({
      title: SAMPLE_ARTICLE.title,
      body: SAMPLE_ARTICLE.body,
      kind: SAMPLE_ARTICLE.kind,
      objective: "leads",
      useCase: "use-case-1-self-promotion",
      lanes: ["buyers", "gtm-engineers", "creators"],
      primaryIcp: "ICP-B",
      isSample: true,
    });
    if (planned.error) return { ok: false, error: planned.error };

    const step = async (r: Promise<ActionResult>) => {
      const res = await r;
      if (!res.ok) throw new Error(res.error);
    };
    await step(writePosts());

    const campaign = await getActiveCampaign();
    const posts = await db
      .select({ id: schema.post.id })
      .from(schema.post)
      .innerJoin(schema.planItem, eq(schema.post.planItemId, schema.planItem.id))
      .where(eq(schema.post.contentId, campaign!.content.id))
      .orderBy(asc(schema.planItem.position));
    await Promise.all(posts.slice(0, -1).map((p) => step(approvePost(p.id))));
    await step(scheduleSuggested());

    const [first] = await db
      .select({ id: schema.scheduleSlot.postId })
      .from(schema.scheduleSlot)
      .innerJoin(schema.post, eq(schema.post.id, schema.scheduleSlot.postId))
      .where(eq(schema.post.contentId, campaign!.content.id))
      .orderBy(asc(schema.scheduleSlot.at))
      .limit(1);
    if (first) await step(publishSimulated(first.id));

    await step(addSampleDays(DEMO_DAYS));
  } catch (e) {
    console.error(e);
    return { ok: false, error: e instanceof Error && e.message ? e.message : "Couldn't load the demo. Try again." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Delete the campaign and everything under it (plan, posts, links, clicks, leads). Back to an empty brief. */
export async function resetAll(): Promise<ActionResult> {
  try {
    await db.delete(schema.content);
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Couldn't reset. Check the database connection and try again." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
