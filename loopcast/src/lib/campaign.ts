import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";

/** Loopcast runs one active campaign: the most recently created source asset. */
export async function getActiveCampaign() {
  const [content] = await db
    .select()
    .from(schema.content)
    .orderBy(desc(schema.content.createdAt))
    .limit(1);
  if (!content) return null;
  const [plan, skipped] = await Promise.all([
    db
      .select()
      .from(schema.planItem)
      .where(eq(schema.planItem.contentId, content.id))
      .orderBy(asc(schema.planItem.position)),
    db.select().from(schema.skipped).where(eq(schema.skipped.contentId, content.id)),
  ]);
  return { content, plan, skipped };
}

export type ActiveCampaign = NonNullable<Awaited<ReturnType<typeof getActiveCampaign>>>;

const PLATFORM_ABBR: Record<string, string> = {
  linkedin: "li",
  newsletter: "nl",
  youtube: "yt",
  instagram: "ig",
  reddit: "rd",
  x: "x",
};
const LANE_ABBR: Record<string, string> = {
  buyers: "buyer",
  "gtm-engineers": "gtmeng",
  creators: "creator",
  other: "main",
};

/** engine-prompt.md rule 4: utm_content = <lane-id>-<icp>-<variant>, e.g. li-buyer-icpb-a. */
export function utmContentFor(platform: string, lane: string, icpId: string, variant = "a") {
  return `${PLATFORM_ABBR[platform] ?? platform}-${LANE_ABBR[lane] ?? lane}-${icpId.replace("-", "").toLowerCase()}-${variant}`;
}

export function slugify(title: string) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .split("-")
    .slice(0, 6)
    .join("-");
  const now = new Date();
  return `${base || "asset"}-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/** One utm_content per plan item; posts that share platform, lane and ICP get variants a, b, c… */
export function utmContents(items: { id: string; platform: string; lane: string; icpId: string }[]) {
  const seen = new Map<string, number>();
  const out = new Map<string, string>();
  for (const p of items) {
    const key = `${p.platform}|${p.lane}|${p.icpId}`;
    const n = seen.get(key) ?? 0;
    seen.set(key, n + 1);
    out.set(p.id, utmContentFor(p.platform, p.lane, p.icpId, String.fromCharCode(97 + n)));
  }
  return out;
}

/** Posts for the active campaign, in plan order (core trio first). */
export async function getPosts(contentId: string) {
  const rows = await db
    .select({ post: schema.post, item: schema.planItem, link: schema.link })
    .from(schema.post)
    .innerJoin(schema.planItem, eq(schema.post.planItemId, schema.planItem.id))
    .leftJoin(schema.link, eq(schema.link.postId, schema.post.id))
    .where(eq(schema.post.contentId, contentId))
    .orderBy(asc(schema.planItem.position));
  return rows;
}

export type PostRow = Awaited<ReturnType<typeof getPosts>>[number];
