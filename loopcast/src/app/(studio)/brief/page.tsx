import { connection } from "next/server";
import { Suspense } from "react";
import { BriefForm, type BriefDefaults } from "@/components/brief-form";
import { getActiveCampaign } from "@/lib/campaign";

async function Loaded() {
  await connection();
  const campaign = await getActiveCampaign().catch(() => null);
  const c = campaign?.content;
  const defaults: BriefDefaults = {
    title: c?.title ?? "",
    body: c?.body ?? "",
    kind: c?.kind ?? "article",
    objective: c?.objective ?? "leads",
    icp: c?.primaryIcp ?? "ICP-B",
    useCase: c?.useCase ?? "use-case-1-self-promotion",
    lanes: c?.lanes ?? ["buyers", "gtm-engineers", "creators"],
    isSample: c?.isSample ?? false,
  };
  return <BriefForm defaults={defaults} hasCampaign={Boolean(c)} />;
}

function Skeleton() {
  return (
    <div aria-busy="true">
      <div className="title-row">
        <div>
          <h1>Brief</h1>
          <p className="sub">Loading the current campaign…</p>
        </div>
        <span className="skeleton" style={{ width: 200, height: 32 }} />
      </div>
      <div className="grid top">
        <div className="panel" style={{ gridColumn: "span 7", height: 560 }} />
        <div className="panel" style={{ gridColumn: "span 5", height: 560 }} />
      </div>
    </div>
  );
}

export default function BriefPage() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Loaded />
    </Suspense>
  );
}
