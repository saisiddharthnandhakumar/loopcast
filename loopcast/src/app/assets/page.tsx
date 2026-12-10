import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PostReview, type ReviewPost } from "@/components/post-review";
import { WritePosts } from "@/components/write-posts";
import { CHANNELS, ICPS, type ChannelKey, type IcpId } from "@/lib/brand/knowledge";
import { getActiveCampaign, getPosts, type PostRow } from "@/lib/campaign";
import type { PostStatus } from "@/lib/db/schema";
import type { HookKey, PostChecks } from "@/lib/engine/writer";

const GROUPS: { id: string; label: string; statuses: PostStatus[] }[] = [
  { id: "review", label: "To review", statuses: ["pending_approval"] },
  { id: "approved", label: "Approved", statuses: ["approved", "scheduled", "simulated_published"] },
  { id: "rejected", label: "Rejected", statuses: ["rejected"] },
];
const DOT: Record<PostStatus, string> = {
  pending_approval: "warn",
  approved: "pos",
  scheduled: "pos",
  simulated_published: "pos",
  rejected: "neg",
};

const FORMAT: Record<string, string> = {
  text_post: "Text post",
  document: "Document carousel",
  short: "Vertical video, under 60s",
  newsletter: "Email",
  reel: "Reel, 9:16",
  long_video: "Long-form video",
  community_post: "Community post",
};

function toReview(r: PostRow): ReviewPost {
  const icp = ICPS[r.post.icpId as IcpId];
  return {
    id: r.post.id,
    channel: r.item.channelKey as ChannelKey,
    channelLabel: CHANNELS[r.item.channelKey as ChannelKey].label,
    audience: `${icp.short} · ${r.post.icpId}`,
    format: FORMAT[r.post.format] ?? r.post.format,
    hooks: r.post.hooks,
    chosenHook: r.post.chosenHook as HookKey,
    body: r.post.body,
    scriptOrSlides: r.post.scriptOrSlides,
    cta: r.post.cta,
    hashtags: r.post.hashtags,
    linkPlacement: r.post.linkPlacement,
    checks: r.post.checks as unknown as PostChecks,
    status: r.post.status,
    rejectReason: r.post.rejectReason,
    version: r.post.version,
    link: r.link ? { url: r.link.url, code: r.link.code, utmContent: r.link.utmContent } : null,
    coreTrio: r.item.coreTrio,
  };
}

function Header({ sub, action }: { sub: string; action?: React.ReactNode }) {
  return (
    <div className="title-row">
      <div>
        <h1>Assets</h1>
        <p className="sub">{sub}</p>
      </div>
      {action}
    </div>
  );
}

async function Loaded({ searchParams }: { searchParams: Promise<{ post?: string }> }) {
  await connection();
  let campaign: Awaited<ReturnType<typeof getActiveCampaign>>;
  let rows: PostRow[] = [];
  try {
    campaign = await getActiveCampaign();
    if (campaign) rows = await getPosts(campaign.content.id);
  } catch {
    return (
      <>
        <Header sub="Posts written from the channel plan." />
        <p className="error-box" role="alert">
          Couldn&apos;t load the posts from the database. <Link href="/assets" className="underline">Retry</Link>
        </p>
      </>
    );
  }
  if (!campaign?.content.understanding)
    return (
      <>
        <Header sub="No source asset yet, so there is nothing to adapt." action={<Link href="/brief" className="btn primary">Start a brief</Link>} />
        <p className="empty">Posts appear here once a brief has been read and its channels planned.</p>
      </>
    );

  const selected = campaign.plan.filter((p) => p.selected);
  const written = new Set(rows.map((r) => r.item.id));
  const missing = selected.filter((p) => !written.has(p.id));

  if (!rows.length) {
    const trio = selected.filter((p) => p.coreTrio).map((p) => CHANNELS[p.channelKey as ChannelKey].label);
    return (
      <>
        <Header sub="Nothing written yet. Every post waits for your approval before it can be scheduled." />
        <section className="panel write-first" aria-labelledby="write-h">
          <h2 id="write-h">
            Write {selected.length} posts from the plan
          </h2>
          <p className="sub-line" style={{ marginTop: 6, maxWidth: "60ch" }}>
            The core trio comes first: {trio.slice(0, -1).join(", ")} and {trio.at(-1)} for {ICPS[campaign.content.primaryIcp as IcpId].short.toLowerCase()}. Each post gets three
            hooks, the platform&apos;s structure, one CTA and a self-check. Proof points are quoted from the source only.
          </p>
          <div style={{ marginTop: 16 }}>
            <WritePosts label={`Write ${selected.length} posts`} />
          </div>
        </section>
      </>
    );
  }

  const { post: wanted } = await searchParams;
  const current = rows.find((r) => r.post.id === wanted) ?? rows.find((r) => r.post.status === "pending_approval") ?? rows[0];
  const approved = rows.filter((r) => ["approved", "scheduled", "simulated_published"].includes(r.post.status)).length;
  const reviewCount = rows.filter((r) => r.post.status === "pending_approval").length;

  return (
    <>
      <Header
        sub={`${approved} of ${rows.length} approved${reviewCount ? `, ${reviewCount} to review` : ""}. Nothing is scheduled or published without your approval.`}
        action={
          approved ? (
            <Link href="/calendar" className="btn primary">
              Schedule {approved} approved
            </Link>
          ) : null
        }
      />
      {missing.length ? (
        <div className="notice notice-row" style={{ marginBottom: "var(--gap)" }}>
          <span>
            {missing.length === 1 ? "1 channel" : `${missing.length} channels`} added on the plan since the last write:{" "}
            {missing.map((p) => CHANNELS[p.channelKey as ChannelKey].label).join(", ")}.
          </span>
          <WritePosts label={`Write ${missing.length} more`} primary={false} />
        </div>
      ) : null}
      <div className="review">
        <nav className="panel queue" aria-label="Posts">
          {GROUPS.map((g) => {
            const items = rows.filter((r) => g.statuses.includes(r.post.status));
            if (!items.length) return null;
            return (
              <div key={g.id} className="queue-group">
                <p className="queue-label">
                  {g.label} <span className="num">{items.length}</span>
                </p>
                <ul>
                  {items.map((r) => (
                    <li key={r.post.id}>
                      <Link
                        href={`/assets?post=${r.post.id}`}
                        scroll={false}
                        className="queue-item"
                        aria-current={r.post.id === current.post.id ? "page" : undefined}
                      >
                        <span className={`dot ${DOT[r.post.status]}`} aria-hidden />
                        <span style={{ minWidth: 0 }}>
                          <span className="truncate font-medium" style={{ display: "block" }}>
                            {CHANNELS[r.item.channelKey as ChannelKey].label}
                          </span>
                          <span className="sub-line truncate" style={{ display: "block" }}>
                            {ICPS[r.post.icpId as IcpId].short} · {r.post.icpId}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>
        <PostReview key={`${current.post.id}-${current.post.version}-${current.post.updatedAt.getTime()}`} post={toReview(current)} />
      </div>
    </>
  );
}

function Skeleton() {
  return (
    <div aria-busy="true">
      <Header sub="Loading the posts…" />
      <div className="review">
        <div className="panel queue" style={{ minHeight: 320 }} />
        <div className="panel" style={{ minHeight: 480 }} />
      </div>
    </div>
  );
}

export default function AssetsPage(props: PageProps<"/assets">) {
  return (
    <Suspense fallback={<Skeleton />}>
      <Loaded searchParams={props.searchParams as Promise<{ post?: string }>} />
    </Suspense>
  );
}
