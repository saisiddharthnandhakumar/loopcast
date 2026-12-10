import "server-only";
import type { IcpId } from "@/lib/brand/knowledge";
import { slugify } from "@/lib/campaign";
import { db, schema } from "@/lib/db";
import type { Lane, Objective, UseCase } from "@/lib/db/schema";
import { generate, isEngineError } from "@/lib/engine/generate";
import type { Campaign } from "@/lib/engine/types";

export interface PlanInput {
  title: string;
  body: string;
  kind: "article" | "transcript" | "report" | "post";
  objective: Objective;
  useCase: UseCase;
  lanes: Lane[];
  primaryIcp: IcpId;
  isSample: boolean;
}

/** Understand → Plan → save. One active campaign: a new one replaces the old (cascade clears its posts and events). */
export async function planCampaign(input: PlanInput): Promise<{ error?: string }> {
  const { title, body, kind, objective, useCase, lanes, primaryIcp, isSample } = input;
  const slug = slugify(title);
  const campaign: Campaign = { objective, useCase, lanes, primaryIcp, landingUrl: `/a/${slug}`, campaignSlug: slug };
  const source = { title, body };

  const understood = await generate({ kind: "understand", source, campaign });
  if (isEngineError(understood)) return { error: understood.ask };
  const planned = await generate({ kind: "plan", source, campaign, understanding: understood.understanding });
  if (isEngineError(planned)) return { error: planned.ask };

  try {
    await db.delete(schema.content);
    const [row] = await db
      .insert(schema.content)
      .values({ slug, title, kind, body, isSample, objective, useCase, lanes, primaryIcp, understanding: understood.understanding })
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
      await db.insert(schema.skipped).values(planned.skipped_platforms.map((s) => ({ contentId: row.id, ...s })));
  } catch (e) {
    console.error(e);
    return { error: "Couldn't save the campaign to the database. Check the connection and try again." };
  }
  return {};
}
