import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { connection } from "next/server";
import { Suspense } from "react";
import { Shell } from "@/components/shell";
import { OBJECTIVES } from "@/lib/brand/knowledge";
import { getActiveCampaign } from "@/lib/campaign";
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`}>
      <body>
        <Shell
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
