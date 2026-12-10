import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PlanSwitch } from "@/components/plan-switch";
import { CHANNELS, ICPS, LANES, OBJECTIVE_LEADS, OBJECTIVES, type ChannelKey, type IcpId } from "@/lib/brand/knowledge";
import { getActiveCampaign, utmContents, type ActiveCampaign } from "@/lib/campaign";

const PRIORITY: Record<string, string> = { must: "Must", should: "Should", optional: "Optional" };
const LANE_LABEL: Record<string, string> = {
  buyers: "Buyers",
  "gtm-engineers": "GTM engineers",
  creators: "Creators",
  other: "Plan",
};

function Plan({ campaign }: { campaign: ActiveCampaign }) {
  const { content, plan, skipped } = campaign;
  const u = content.understanding!;
  const selected = plan.filter((p) => p.selected);
  const platforms = new Set(selected.map((p) => p.platform)).size;
  const laneOrder = ["buyers", "gtm-engineers", "creators", "other"];
  const lanes = laneOrder.filter((l) => plan.some((p) => p.lane === l));
  const objective = OBJECTIVES.find((o) => o.id === content.objective)!;
  const primary = ICPS[content.primaryIcp as IcpId];
  const utm = utmContents(plan);

  return (
    <>
      <div className="title-row">
        <div>
          <h1>Channels</h1>
          <p className="sub">
            {selected.length} posts across {platforms} platforms for {lanes.length === 1 ? "one audience" : `${lanes.length} audiences`}. The core trio
            for {primary.short.toLowerCase()} is generated first.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/brief" className="btn">
            Edit brief
          </Link>
          <Link href="/assets" className="btn primary">
            Write and review posts
          </Link>
        </div>
      </div>

      <section className="panel" aria-labelledby="understand-h" style={{ marginBottom: "var(--gap)" }}>
        <header>
          <h2 id="understand-h">What the source says</h2>
          <span className="meta">Proof points are quoted word for word</span>
        </header>
        <div className="understand">
          <div>
            <p className="claim">{u.core_claim}</p>
            <dl className="kv" style={{ marginTop: 16 }}>
              <dt>Who it helps</dt>
              <dd>{primary.name}</dd>
              <dt>Their fear</dt>
              <dd>{primary.fear}</dd>
              <dt>Action</dt>
              <dd>{u.action}</dd>
              <dt>Source</dt>
              <dd>
                <span className="num">{u.word_count.toLocaleString("en-IN")}</span> words · {content.kind}
                {content.isSample ? (
                  <>
                    {" "}
                    <span className="pill sample">Sample</span>
                  </>
                ) : null}
              </dd>
            </dl>
          </div>
          <ol className="quote-list" aria-label="Proof points">
            {u.proof_points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
        </div>
      </section>

      {lanes.map((lane) => {
        const items = plan.filter((p) => p.lane === lane);
        const meta = LANES.find((l) => l.id === lane);
        return (
          <section key={lane} aria-labelledby={`lane-${lane}`} style={{ marginBottom: "var(--gap)" }}>
            <div className="section-head">
              <h2 id={`lane-${lane}`}>
                {LANE_LABEL[lane]}
                {meta ? <span style={{ color: "var(--muted)", fontWeight: 400 }}> · {meta.audience}</span> : null}
              </h2>
              <p>{meta?.detail ?? `Routed from the icp.md matrix for ${primary.short.toLowerCase()}.`}</p>
            </div>
            <div className="plan-list">
              <div className="plan-row plan-head" aria-hidden>
                <span>Channel</span>
                <span>Why here</span>
                <span>Goal and tracking</span>
                <span className="text-right">Include</span>
              </div>
              {items.map((p) => {
                const spec = CHANNELS[p.channelKey as ChannelKey];
                const icp = ICPS[p.icpId as IcpId];
                return (
                  <div key={p.id} className="plan-row" data-off={!p.selected || undefined}>
                    <div>
                      <p className="font-medium">{spec.label}</p>
                      <p className="sub-line">
                        {icp.short} · {p.icpId}
                      </p>
                      <p style={{ marginTop: 6 }}>
                        {p.coreTrio ? <span className="pill accent">Core trio</span> : <span className="pill">{PRIORITY[p.priority]}</span>}
                      </p>
                    </div>
                    <div>
                      <p>{p.whyThisPlatform}</p>
                      <p className="sub-line" style={{ marginTop: 6 }}>
                        <span className="font-medium" style={{ color: "var(--text)" }}>Reach: </span>
                        {p.reachRationale}
                      </p>
                    </div>
                    <div>
                      <p>{p.goal}</p>
                      <p className="utm" style={{ marginTop: 6 }}>
                        <span>
                          {spec.utmSource} · {spec.utmMedium}
                        </span>
                        <span>{utm.get(p.id)}</span>
                      </p>
                      <p className="sub-line">Link: {spec.linkPlacement.toLowerCase()}</p>
                    </div>
                    <div className="plan-switch">
                      <PlanSwitch id={p.id} selected={p.selected} locked={p.coreTrio} label={`${spec.label} for ${icp.short}`} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      <div className="grid top">
        <section className="panel" style={{ gridColumn: "span 7" }} aria-labelledby="skipped-h">
          <header>
            <h2 id="skipped-h">Skipped</h2>
            <span className="meta num">{skipped.length} platforms</span>
          </header>
          {skipped.length ? (
            <div className="rows">
              {skipped.map((s) => (
                <div key={s.id} className="row skip-row">
                  <span className="font-medium">
                    {s.platform}
                  </span>
                  <span style={{ color: "var(--muted)" }}>{s.reason}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty">Every platform in the matrix made the plan.</p>
          )}
        </section>
        <section className="panel" style={{ gridColumn: "span 5" }} aria-labelledby="basis-h">
          <header>
            <h2 id="basis-h">How this plan was chosen</h2>
          </header>
          <dl className="kv">
            <dt>Audience</dt>
            <dd>
              {content.primaryIcp} · {primary.name}
            </dd>
            <dt>Objective</dt>
            <dd>
              {objective.label}: leads with {OBJECTIVE_LEADS[content.objective].map((k) => CHANNELS[k].label).join(" and ")}
            </dd>
            <dt>Routing</dt>
            <dd>
              icp.md §4 matrix{content.useCase === "use-case-1-self-promotion" ? " and the §6a campaign map" : ""}
            </dd>
            <dt>Order</dt>
            <dd>Core trio first, then the extra lanes</dd>
            <dt>Every link</dt>
            <dd>
              Points back to the source page, <span className="mono">/a/{content.slug}</span>, with its pilot form
            </dd>
          </dl>
        </section>
      </div>
    </>
  );
}

async function Loaded() {
  await connection();
  let campaign: Awaited<ReturnType<typeof getActiveCampaign>>;
  try {
    campaign = await getActiveCampaign();
  } catch {
    return (
      <>
        <div className="title-row">
          <h1>Channels</h1>
        </div>
        <p className="error-box" role="alert">
          Couldn&apos;t load the channel plan from the database. <Link href="/channels" className="underline">Retry</Link>
        </p>
      </>
    );
  }
  if (!campaign?.content.understanding)
    return (
      <>
        <div className="title-row">
          <div>
            <h1>Channels</h1>
            <p className="sub">No source asset yet, so there is nothing to route.</p>
          </div>
          <Link href="/brief" className="btn primary">
            Start a brief
          </Link>
        </div>
        <p className="empty">The channel plan appears here once a brief has been read. To see the whole loop first, use Load demo in the sidebar.</p>
      </>
    );
  return <Plan campaign={campaign} />;
}

function Skeleton() {
  return (
    <div aria-busy="true">
      <div className="title-row">
        <div>
          <h1>Channels</h1>
          <p className="sub">Loading the plan…</p>
        </div>
      </div>
      <div className="panel" style={{ height: 260, marginBottom: "var(--gap)" }} />
      <div className="rows">
        {[0, 1, 2].map((i) => (
          <div key={i} className="row">
            <span className="skeleton" style={{ width: "100%", height: 72 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ChannelsPage() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Loaded />
    </Suspense>
  );
}
