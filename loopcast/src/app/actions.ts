"use server";

import { and, eq, ne } from "drizzle-orm";
import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ICPS, type IcpId } from "@/lib/brand/knowledge";
import { slugify } from "@/lib/campaign";
import { db, schema } from "@/lib/db";
import type { Lane, Objective } from "@/lib/db/schema";
import { generate, isEngineError } from "@/lib/engine/generate";
import type { Campaign } from "@/lib/engine/types";

export interface BriefState {
  error?: string;
  values?: Record<string, string>;
}

const KINDS = ["article", "transcript", "report", "post"] as const;
const OBJECTIVES: Objective[] = ["leads", "awareness", "engagement"];

/** Brief → Understand → Plan. No auth: single-workspace demo. */
export async function createCampaign(_prev: BriefState, form: FormData): Promise<BriefState> {
  const title = String(form.get("title") ?? "").trim();
  const body = String(form.get("body") ?? "").trim();
  const kind = String(form.get("kind") ?? "article") as (typeof KINDS)[number];
  const objective = String(form.get("objective") ?? "leads") as Objective;
  const primaryIcp = String(form.get("icp") ?? "ICP-B") as IcpId;
  const isSample = form.get("isSample") === "true";
  const useCase = form.get("useCase") === "custom" ? "custom" : "use-case-1-self-promotion";
  const lanes = (["buyers", ...form.getAll("lanes").map(String)] as Lane[]).filter(
    (l, i, a) => a.indexOf(l) === i,
  );
  const values = { title, body, kind, objective, icp: primaryIcp, useCase, isSample: String(isSample) };

  if (!title) return { error: "Give the source asset a title.", values };
  if (!KINDS.includes(kind) || !OBJECTIVES.includes(objective) || !(primaryIcp in ICPS))
    return { error: "Pick a content type, an objective and an audience.", values };

  const slug = slugify(title);
  const campaign: Campaign = {
    objective,
    useCase,
    lanes,
    primaryIcp,
    landingUrl: `/a/${slug}`,
    campaignSlug: slug,
  };
  const source = { title, body };

  const understood = await generate({ kind: "understand", source, campaign });
  if (isEngineError(understood)) return { error: understood.ask, values };

  const planned = await generate({
    kind: "plan",
    source,
    campaign,
    understanding: understood.understanding,
  });
  if (isEngineError(planned)) return { error: planned.ask, values };

  try {
    // one active campaign: a new brief replaces the old one (cascade clears its plan, posts and events)
    await db.delete(schema.content);
    const [row] = await db
      .insert(schema.content)
      .values({
        slug,
        title,
        kind,
        body,
        isSample,
        objective,
        useCase,
        lanes,
        primaryIcp,
        understanding: understood.understanding,
      })
      .returning({ id: schema.content.id });
    await db.insert(schema.planItem).values(
      planned.plan.map((p, position) => ({
        contentId: row.id,
        position,
        lane: p.lane,
        icpId: p.icp_id,
        platform: p.platform,
        format: p.format,
        channelKey: p.channel,
        priority: p.priority,
        coreTrio: p.core_trio,
        goal: p.goal,
        whyThisPlatform: p.why_this_platform,
        reachRationale: p.reach_rationale,
        selected: true,
      })),
    );
    if (planned.skipped_platforms.length)
      await db
        .insert(schema.skipped)
        .values(planned.skipped_platforms.map((s) => ({ contentId: row.id, ...s })));
  } catch (e) {
    console.error(e);
    return { error: "Couldn't save the campaign to the database. Check the connection and try again.", values };
  }
  revalidatePath("/", "layout");
  redirect("/channels");
}

export async function setPlanItemSelected(id: string, selected: boolean) {
  const [item] = await db.select().from(schema.planItem).where(eq(schema.planItem.id, id));
  if (!item || item.coreTrio) return; // the core trio is always generated (engine-prompt.md rule 7)
  await db.update(schema.planItem).set({ selected }).where(eq(schema.planItem.id, id));
  // dropping a channel drops its draft; published posts stay as a record
  if (!selected)
    await db
      .delete(schema.post)
      .where(and(eq(schema.post.planItemId, id), ne(schema.post.status, "simulated_published")));
  revalidatePath("/", "layout");
  refresh();
}
