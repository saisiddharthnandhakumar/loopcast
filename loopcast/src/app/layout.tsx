import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { connection } from "next/server";
import { Suspense } from "react";
import { Shell } from "@/components/shell";
import { OBJECTIVES } from "@/lib/brand/knowledge";
import { and, eq } from "drizzle-orm";
import { getActiveCampaign } from "@/lib/campaign";
import { db, schema } from "@/lib/db";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Loopcast",
  description: "Turn one piece of B2B content into approved, tracked posts across channels.",
};

async function Scope() {
  await connection();
  const campaign = await getActiveCampaign().catch(() => null);
  if (!campaign)
    return (
      <div className="scope">
        <span>Loopcast</span>
        <span aria-hidden>/</span>
        <strong>No campaign yet</strong>
      </div>
    );
  const objective = OBJECTIVES.find((o) => o.id === campaign.content.objective)?.label;
  return (
    <>
      <div className="scope">
        <span className="hidden sm:inline">Campaign</span>
        <span className="hidden sm:inline" aria-hidden>/</span>
        <strong title={campaign.content.title}>{campaign.content.title}</strong>
        {campaign.content.isSample ? <span className="pill sample">Sample</span> : null}
      </div>
      <div className="end topbar-meta">
        <span className="stamp">Objective: {objective}</span>
      </div>
    </>
  );
}

/** Posts waiting for a human decision, shown on the Assets nav item. */
async function ReviewCount() {
  await connection();
  const campaign = await getActiveCampaign().catch(() => null);
  if (!campaign) return null;
  const rows = await db
    .select({ id: schema.post.id })
    .from(schema.post)
    .where(and(eq(schema.post.contentId, campaign.content.id), eq(schema.post.status, "pending_approval")))
    .catch(() => []);
  if (!rows.length) return null;
  return (
    <span className="nav-count num" aria-label={`${rows.length} to review`}>
      {rows.length}
    </span>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`}>
      <body>
        <Shell
          counts={
            <Suspense fallback={null}>
              <ReviewCount />
            </Suspense>
          }
          scope={
            <Suspense fallback={<div className="scope"><span className="skeleton" style={{ width: 220, height: 16 }} /></div>}>
              <Scope />
            </Suspense>
          }
        >
          {children}
        </Shell>
      </body>
    </html>
  );
}
