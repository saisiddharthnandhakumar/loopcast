import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getActiveCampaign } from "@/lib/campaign";

async function Go(): Promise<null> {
  await connection();
  const campaign = await getActiveCampaign().catch(() => null);
  redirect(campaign ? "/channels" : "/brief");
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <Go />
    </Suspense>
  );
}
