import Link from "next/link";
import { headers } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { EngagementEntry, SimControls } from "@/components/results-controls";
import { ICPS, type IcpId } from "@/lib/brand/knowledge";
import { getActiveCampaign } from "@/lib/campaign";
import { MIN_CLICKS, MIN_HOURS } from "@/lib/engine/recommend";
import { IST } from "@/lib/engine/scheduler";
import { CHANNEL_NAME } from "@/lib/hdyhau";
import { loadCounts, loadResults, type Results, type View } from "@/lib/results";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const name = (c: string) => CHANNEL_NAME[c] ?? c;
const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(a / b < 0.1 && a > 0 ? 1 : 0)}%` : "–");
const when = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: IST, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);

function Header({ sub, action }: { sub: string; action?: React.ReactNode }) {
  return (
    <div className="title-row">
      <div>
        <h1>Results</h1>
        <p className="sub">{sub}</p>
      </div>
      {action}
    </div>
  );
}

function Tag({ view }: { view: View }) {
  return view === "sample" ? <span className="pill sample">Sample data</span> : null;
}

function finding(r: Results, view: View) {
  if (!r.totals.clicks && !r.totals.leads)
    return view === "sample" ? "No sample events yet. Simulate a day to see how the week could play out." : "No real clicks or sign-ups yet. Share a short link, or simulate a day to see Sample data.";
  const top = [...r.channels].sort((a, b) => b.clicks - a.clicks)[0];
  const dark = Object.entries(r.hdyhau).filter(([c]) => !r.channels.some((x) => x.channel === c && x.clicks > 0) && c !== "other").sort((a, b) => b[1] - a[1])[0];
  const parts = [`${name(top.channel)} brought ${pct(top.clicks, r.totals.clicks)} of ${view === "sample" ? "sample " : ""}clicks (${top.clicks} of ${r.totals.clicks}).`];
  if (dark && dark[1] >= 2) parts.push(`${dark[1]} leads named ${name(dark[0])}, where no tracked link was posted.`);
  return parts.join(" ");
}

function ChannelBars({ r }: { r: Results }) {
  const rows = [...r.channels].sort((a, b) => b.clicks - a.clicks);
  const max = Math.max(1, ...rows.map((c) => c.clicks));
  return (
    <div className="bars" role="list" aria-label="Clicks by channel">
      {rows.map((c) => (
        <div key={c.channel} className="bar-row" role="listitem" tabIndex={0} aria-label={`${name(c.channel)}: ${plural(c.clicks, "click")}, ${plural(c.leads, "lead")}`}>
          <span className="bar-label">{name(c.channel)}</span>
          <span className="bar-track">
            <span className="bar" style={{ width: `${(c.clicks / max) * 100}%` }} />
            <span className="bar-value num">{c.clicks}</span>
          </span>
          <span className="bar-tip" role="tooltip">
            <strong>{name(c.channel)}</strong>
            <span className="num">
              {plural(c.clicks, "click")} · {plural(c.leads, "lead")} · {pct(c.leads, c.clicks)} click → lead
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}

function NextAction({ r, view }: { r: Results; view: View }) {
  const rec = r.recommendation;
  if (!rec) return <p className="error-box">The recommendation engine didn&apos;t answer. Reload to try again.</p>;
  const [first, ...rest] = rec.actions;
  const waiting = rec.waiting.filter((w) => w.clicks > 0 || r.channels.find((c) => c.channel === w.channel)?.firstOutAt);
  return (
    <section className="panel next" aria-labelledby="next-h">
      <header>
        <h2 id="next-h">Next action</h2>
        <span className="meta">company.md §11 rules · {view === "sample" ? "on Sample data" : "on real data"}</span>
      </header>
      {first ? (
        <>
          <p className="next-title">{first.title}</p>
          <p className="next-why">{first.why}</p>
          <dl className="next-numbers">
            {first.numbers.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd className="num">{v}</dd>
              </div>
            ))}
          </dl>
          {rest.length ? (
            <div className="next-more">
              <p className="queue-label">Also worth doing</p>
              <ul>
                {rest.map((a) => (
                  <li key={a.rule + a.channel}>
                    <span className="font-medium">{a.title}</span>
                    <span className="sub-line"> · {a.numbers.map(([k, v]) => `${k}: ${v}`).join(" · ")}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      ) : (
        <>
          <p className="next-title">Too little data to recommend anything yet</p>
          <p className="next-why">
            A channel needs at least {MIN_CLICKS} clicks or {MIN_HOURS} hours since its first post went out before the rules read it. Recommending on less would be guessing.
          </p>
        </>
      )}
      {waiting.length ? (
        <div className="next-more">
          <p className="queue-label">Still collecting</p>
          <ul>
            {waiting.map((w) => (
              <li key={w.channel}>
                <span className="font-medium">{name(w.channel)}</span>
                <span className="sub-line num">
                  {" "}
                  · {w.clicks}/{MIN_CLICKS} clicks · {w.hours}/{MIN_HOURS} hours
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

async function Loaded({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  await connection();
  const campaign = await getActiveCampaign().catch(() => undefined);
  if (campaign === undefined)
    return (
      <>
        <Header sub="Clicks, engagement and leads by channel." />
        <p className="error-box" role="alert">
          Couldn&apos;t load results from the database. <Link href="/results" className="underline">Retry</Link>
        </p>
      </>
    );
  if (!campaign)
    return (
      <>
        <Header sub="No campaign yet." action={<Link href="/brief" className="btn primary">Start a brief</Link>} />
        <p className="empty">Results appear once posts are approved, given tracked links and scheduled. To see the whole loop first, use Load demo in the sidebar.</p>
      </>
    );

  const { view: asked } = await searchParams;
  const a = await loadCounts(campaign.content);
  if (!a.hasLinks)
    return (
      <>
        <Header sub="Nothing to track yet: tracked links are created when posts are approved." action={<Link href="/assets" className="btn primary">Review posts</Link>} />
        <p className="empty">Approve a post to get its short link, then schedule it.</p>
      </>
    );
  const view: View = asked === "sample" || asked === "real" ? asked : a.realClicks + a.realLeads > 0 ? "real" : "sample";
  const [r, h] = await Promise.all([loadResults(campaign.content, view), headers()]);
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;

  return (
    <>
      <Header sub={finding(r, view)} action={<SimControls nextDay={a.nextDay} hasSample={a.sampleClicks + a.sampleLeads > 0} view={view} />} />

      <nav className="segmented view-switch" aria-label="Data shown">
        <Link href="/results?view=real" aria-current={view === "real" ? "page" : undefined} scroll={false}>
          Real data <span className="num">· {plural(a.realClicks, "click")}, {plural(a.realLeads, "lead")}</span>
        </Link>
        <Link href="/results?view=sample" aria-current={view === "sample" ? "page" : undefined} scroll={false}>
          Sample data <span className="num">· {plural(a.sampleClicks, "click")}, {plural(a.sampleLeads, "lead")}</span>
        </Link>
      </nav>
      <p className="sub-line" style={{ margin: "8px 0 var(--gap)" }}>
        {view === "sample"
          ? "Sample data is simulated for the demo, as if each scheduled post went out at its slot. It is never added to real numbers."
          : "Real data: clicks on the short links and sign-ups on the source page. Likes and comments are entered by hand and marked “Manually entered”."}
      </p>

      <div className="kpis" style={{ marginBottom: "var(--gap)" }}>
        {[
          ["Clicks", r.totals.clicks, "On tracked short links"],
          ["Engagement", r.totals.engagement, view === "sample" ? "Likes, comments, saves, shares" : "Manually entered"],
          ["Leads", r.totals.leads, `${pct(r.totals.leads, r.totals.clicks)} of clicks`],
          ["Named elsewhere", r.totals.mismatched, "HDYHAU differs from the link they used"],
        ].map(([label, value, note]) => (
          <div key={label as string} className="kpi">
            <p className="kpi-label">{label}</p>
            <p className="kpi-value num">
              {(value as number).toLocaleString("en-IN")} <Tag view={view} />
            </p>
            <p className="delta">{note}</p>
          </div>
        ))}
      </div>

      <div className="grid top" style={{ marginBottom: "var(--gap)" }}>
        <div style={{ gridColumn: "span 7", minWidth: 0 }}>
          <NextAction r={r} view={view} />
        </div>
        <section className="panel" style={{ gridColumn: "span 5" }} aria-labelledby="bars-h">
          <header>
            <h2 id="bars-h">Clicks by channel</h2>
            <Tag view={view} />
          </header>
          {r.totals.clicks ? <ChannelBars r={r} /> : <p className="empty">No clicks yet.</p>}
          {r.recommendation?.evergreen ? (
            <div className="evergreen">
              <p className="queue-label">Day 8: evergreen round</p>
              <p>
                Re-run the asset on <span className="font-medium">{name(r.recommendation.evergreen.channel)}</span> as a{" "}
                {r.recommendation.evergreen.format.toLowerCase()}, hook: “{r.recommendation.evergreen.newHook}”
              </p>
              {r.recommendation.evergreen.proofPoints.length ? (
                <p className="sub-line">Unused proof points to post on their own: {r.recommendation.evergreen.proofPoints.map((p) => `“${p}”`).join(" ")}</p>
              ) : null}
            </div>
          ) : null}
        </section>
      </div>

      <section aria-labelledby="by-channel-h" style={{ marginBottom: "var(--gap)" }}>
        <div className="section-head">
          <h2 id="by-channel-h">By channel</h2>
          <p>Lead source is the first tracked link a person used (utm_source).</p>
        </div>
        <div className="table-wrap panel flush">
          <table>
            <thead>
              <tr>
                <th>Channel</th>
                <th className="text-right">Posts</th>
                <th className="text-right">Clicks</th>
                <th className="text-right">Engagement</th>
                <th className="text-right">Leads</th>
                <th className="text-right">Click → lead</th>
                <th className="text-right">Named in HDYHAU</th>
                <th>Data</th>
              </tr>
            </thead>
            <tbody>
              {[...r.channels].sort((x, y) => y.clicks - x.clicks).map((c) => {
                const w = r.recommendation?.waiting.find((x) => x.channel === c.channel);
                return (
                  <tr key={c.channel}>
                    <td className="font-medium">{name(c.channel)}</td>
                    <td className="text-right num">{c.posts}</td>
                    <td className="text-right num">{c.clicks}</td>
                    <td className="text-right num">{c.likes + c.comments + c.saves + c.shares}</td>
                    <td className="text-right num">{c.leads}</td>
                    <td className="text-right num">{pct(c.leads, c.clicks)}</td>
                    <td className="text-right num">{r.hdyhau[c.channel] ?? 0}</td>
                    <td>{w ? <span className="sub-line num">Collecting · {w.clicks}/{MIN_CLICKS} clicks</span> : <span className="pill pos">Enough</span>}</td>
                  </tr>
                );
              })}
              {Object.entries(r.hdyhau)
                .filter(([c]) => !r.channels.some((x) => x.channel === c))
                .map(([c, n]) => (
                  <tr key={c}>
                    <td className="font-medium">
                      {name(c)} <span className="pill">No tracked link</span>
                    </td>
                    <td className="text-right num">0</td>
                    <td className="text-right num">0</td>
                    <td className="text-right num">–</td>
                    <td className="text-right num">–</td>
                    <td className="text-right num">–</td>
                    <td className="text-right num">{n}</td>
                    <td>
                      <span className="sub-line">Seen only in HDYHAU</span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="by-post-h" style={{ marginBottom: "var(--gap)" }}>
        <div className="section-head">
          <h2 id="by-post-h">By post</h2>
          <p>Each post has one short link. Share it as-is; every visit is logged and redirected to the source page.</p>
        </div>
        <div className="table-wrap panel flush">
          <table>
            <thead>
              <tr>
                <th>Post</th>
                <th>Short link</th>
                <th className="text-right">Clicks</th>
                <th className="text-right">Engagement</th>
                <th className="text-right">Leads</th>
                {view === "real" ? <th /> : null}
              </tr>
            </thead>
            <tbody>
              {r.perPost.map((p) => (
                <tr key={p.postId}>
                  <td>
                    <span className="font-medium">{p.label}</span>
                    <span className="sub">
                      {ICPS[p.icpId as IcpId].short} · {p.status === "simulated_published" ? "Simulated: published" : p.status === "scheduled" ? "Scheduled" : "Approved"}
                    </span>
                  </td>
                  <td>
                    <a className="mono link-code" href={`/l/${p.code}`} target="_blank" rel="noreferrer">
                      {origin.replace(/^https?:\/\//, "")}/l/{p.code}
                    </a>
                    <span className="sub mono">{p.utmContent}</span>
                  </td>
                  <td className="text-right num">{p.clicks}</td>
                  <td className="text-right num">
                    {p.likes + p.comments + p.saves + p.shares}
                    {p.manual ? <span className="sub">Manually entered</span> : null}
                  </td>
                  <td className="text-right num">{p.leads}</td>
                  {view === "real" ? <td className="text-right">{p.status === "simulated_published" ? <EngagementEntry postId={p.postId} label={p.label} /> : null}</td> : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="leads-h">
        <div className="section-head">
          <h2 id="leads-h">
            Leads <Tag view={view} />
          </h2>
          <p>When the link and the answer disagree, both are kept. That gap is the dark-social signal.</p>
        </div>
        {r.leads.length ? (
          <div className="table-wrap panel flush">
            <table>
              <thead>
                <tr>
                  <th>When (IST)</th>
                  <th>Lead</th>
                  <th>First tracked link</th>
                  <th>How they say they heard</th>
                </tr>
              </thead>
              <tbody>
                {r.leads.slice(0, 40).map((l) => {
                  const differs = (l.hdyhauChannel ?? "other") !== (l.source ?? "direct");
                  return (
                    <tr key={l.id}>
                      <td className="num" style={{ whiteSpace: "nowrap" }}>
                        {when(l.ts)}
                      </td>
                      <td>
                        <span className="font-medium">{l.name}</span>
                        <span className="sub">{l.company ?? l.email}</span>
                      </td>
                      <td>{l.post ? `${name(l.source ?? "")} · ${l.post.link.utmContent}` : <span className="sub-line">None</span>}</td>
                      <td>
                        “{l.hdyhau}”
                        <span className="sub">{differs ? `Names ${name(l.hdyhauChannel ?? "other")}, not the link` : "Matches the link"}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {r.leads.length > 40 ? <p className="sub-line" style={{ padding: "10px 12px" }}>Showing the latest 40 of {r.leads.length}.</p> : null}
          </div>
        ) : (
          <p className="empty">No leads yet. They appear when someone joins the pilot on the source page.</p>
        )}
      </section>
    </>
  );
}

function Skeleton() {
  return (
    <div aria-busy="true">
      <Header sub="Loading results…" />
      <div className="kpis" style={{ height: 96, marginBottom: "var(--gap)" }} />
      <div className="panel" style={{ height: 260 }} />
    </div>
  );
}

export default function ResultsPage(props: PageProps<"/results">) {
  return (
    <Suspense fallback={<Skeleton />}>
      <Loaded searchParams={props.searchParams as Promise<{ view?: string }>} />
    </Suspense>
  );
}
