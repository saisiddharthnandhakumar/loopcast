import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { and, eq, inArray } from "drizzle-orm";
import { CalendarBoard, ReadyTray, type CalDay, type CalItem, type Pending } from "@/components/calendar-board";
import { CHANNELS, ICPS, type ChannelKey, type IcpId } from "@/lib/brand/knowledge";
import { getActiveCampaign } from "@/lib/campaign";
import { db, schema } from "@/lib/db";
import { generate, isEngineError } from "@/lib/engine/generate";
import { IST, addDays, clock, tzAbbr, weekAnchor, ymdIn } from "@/lib/engine/scheduler";
import type { IcpId as Icp } from "@/lib/brand/knowledge";

const dayLabel = (ymd: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(new Date(`${ymd}T00:00:00Z`));
const whenIst = (d: Date) =>
  `${new Intl.DateTimeFormat("en-GB", { timeZone: IST, weekday: "short", day: "numeric", month: "short" }).format(d)}, ${clock(d, IST)} IST`;

function Header({ sub, action }: { sub: string; action?: React.ReactNode }) {
  return (
    <div className="title-row">
      <div>
        <h1>Calendar</h1>
        <p className="sub">{sub}</p>
      </div>
      {action}
    </div>
  );
}

async function Loaded() {
  await connection();
  let campaign: Awaited<ReturnType<typeof getActiveCampaign>>;
  let rows: { post: typeof schema.post.$inferSelect; item: typeof schema.planItem.$inferSelect; slot: typeof schema.scheduleSlot.$inferSelect | null; link: typeof schema.link.$inferSelect | null }[] = [];
  try {
    campaign = await getActiveCampaign();
    if (campaign)
      rows = await db
        .select({ post: schema.post, item: schema.planItem, slot: schema.scheduleSlot, link: schema.link })
        .from(schema.post)
        .innerJoin(schema.planItem, eq(schema.post.planItemId, schema.planItem.id))
        .leftJoin(schema.scheduleSlot, eq(schema.scheduleSlot.postId, schema.post.id))
        .leftJoin(schema.link, eq(schema.link.postId, schema.post.id))
        // approved posts only: drafts and rejected posts never reach the calendar
        .where(and(eq(schema.post.contentId, campaign.content.id), inArray(schema.post.status, ["approved", "scheduled", "simulated_published"])))
        .orderBy(schema.planItem.position);
  } catch {
    return (
      <>
        <Header sub="Approved posts, by day." />
        <p className="error-box" role="alert">
          Couldn&apos;t load the calendar from the database. <Link href="/calendar" className="underline">Retry</Link>
        </p>
      </>
    );
  }
  if (!campaign?.content.understanding)
    return (
      <>
        <Header sub="No campaign yet." action={<Link href="/brief" className="btn primary">Start a brief</Link>} />
        <p className="empty">The calendar fills once posts are written and approved. To see the whole loop first, use Load demo in the sidebar.</p>
      </>
    );
  if (!rows.length)
    return (
      <>
        <Header sub="Only approved posts can be scheduled, and none are approved yet." action={<Link href="/assets" className="btn primary">Review posts</Link>} />
        <p className="empty">Approve a post on the Assets screen and it appears here with a suggested time.</p>
      </>
    );

  const c = campaign.content;
  const anchor = weekAnchor(c.createdAt);
  const days: CalDay[] = Array.from({ length: 7 }, (_, i) => ({ day: i + 1, label: dayLabel(addDays(anchor, i)) }));
  const label = (r: (typeof rows)[number]) => ({
    channelLabel: CHANNELS[r.item.channelKey as ChannelKey].label,
    audience: `${ICPS[r.post.icpId as IcpId].short} · ${r.post.icpId}`,
  });

  const items: CalItem[] = rows
    .filter((r) => r.slot)
    .map((r) => {
      const s = r.slot!;
      const at = s.at;
      const columnYmd = addDays(anchor, s.day - 1);
      return {
        postId: r.post.id,
        ...label(r),
        coreTrio: r.item.coreTrio,
        published: r.post.status === "simulated_published",
        publishedLabel: s.publishedAt ? `on ${whenIst(s.publishedAt)}` : null,
        day: s.day,
        atMs: at.getTime(),
        timeIst: clock(at, IST),
        whenIst: whenIst(at),
        nextDay: ymdIn(at, IST) > columnYmd,
        audienceTime: s.audienceTz === IST ? null : `${clock(at, s.audienceTz)} ${tzAbbr(at, s.audienceTz)}`,
        audienceZone: s.audienceTz,
        reason: s.reason,
        moved: at.getTime() !== s.suggestedAt.getTime(),
        suggestedLabel: whenIst(s.suggestedAt),
        hook: r.post.hooks[r.post.chosenHook as "A" | "B" | "C"],
        utmContent: r.link?.utmContent ?? null,
      };
    });

  const waiting = rows.filter((r) => r.post.status === "approved" && !r.slot);
  let pending: Pending[] = [];
  if (waiting.length) {
    const res = await generate({
      kind: "schedule",
      campaign: { objective: c.objective, useCase: c.useCase, lanes: c.lanes, primaryIcp: c.primaryIcp as Icp, landingUrl: `/a/${c.slug}`, campaignSlug: c.slug },
      anchor,
      items: waiting.map((r) => ({ postId: r.post.id, lane: r.item.lane, icpId: r.item.icpId as IcpId, channel: r.item.channelKey as ChannelKey, coreTrio: r.item.coreTrio })),
      taken: rows.filter((r) => r.slot).map((r) => ({ day: r.slot!.day, channel: r.item.channelKey, at: r.slot!.at })),
    });
    if (!isEngineError(res))
      pending = [...res.calendar].sort((a, b) => a.at.localeCompare(b.at)).map((s) => {
        const r = waiting.find((w) => w.post.id === s.post_id)!;
        const at = new Date(s.at);
        return {
          postId: s.post_id,
          ...label(r),
          suggestion: `Day ${s.day} · ${whenIst(at)}${s.audience_tz === IST ? "" : ` (${s.audience_time})`}`,
          reason: s.reason,
        };
      });
  }

  const published = items.filter((i) => i.published).length;
  const approvedTotal = rows.length;
  const notApproved = await db
    .select({ id: schema.post.id })
    .from(schema.post)
    .where(and(eq(schema.post.contentId, c.id), inArray(schema.post.status, ["pending_approval", "rejected"])));

  return (
    <>
      <Header
        sub={`Week of ${days[0].label} – ${days[6].label}. ${items.length} of ${approvedTotal} approved posts scheduled${published ? `, ${published} simulated as published` : ""}. Times in IST, with the audience's local time.`}
        action={
          notApproved.length ? (
            <Link href="/assets" className="btn">
              {notApproved.length} not approved yet
            </Link>
          ) : null
        }
      />
      {pending.length ? <ReadyTray items={pending} /> : null}
      {items.length ? (
        <CalendarBoard days={days} items={items} />
      ) : (
        <p className="empty">Nothing on the calendar yet. Schedule the approved posts above to place them on the week.</p>
      )}
    </>
  );
}

function Skeleton() {
  return (
    <div aria-busy="true">
      <Header sub="Loading the calendar…" />
      <div className="week">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="week-day" style={{ minHeight: 240 }} />
        ))}
      </div>
    </div>
  );
}

export default function CalendarPage() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Loaded />
    </Suspense>
  );
}
