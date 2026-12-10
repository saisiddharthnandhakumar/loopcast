import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { LeadForm } from "@/components/lead-form";
import { db, schema } from "@/lib/db";

async function Source({ params, searchParams }: PageProps<"/a/[slug]">) {
  await connection();
  const { slug } = await params;
  const sp = await searchParams;
  const utmContent = typeof sp.utm_content === "string" ? sp.utm_content : "";
  const [content] = await db.select().from(schema.content).where(eq(schema.content.slug, slug));
  if (!content) notFound();
  let paras = content.body.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  // pasted text often arrives as one block; break it every few sentences so it reads as an article
  if (paras.length === 1) {
    const sentences = paras[0].split(/(?<=[.!?])\s+(?=[A-Z“"])/);
    paras = [];
    for (let i = 0; i < sentences.length; i += 4) paras.push(sentences.slice(i, i + 4).join(" "));
  }
  return (
    <>
      <header className="public-head">
        <span className="public-mark">Loopcast</span>
        {content.isSample ? <span className="pill sample">Sample article</span> : null}
        <a href="#pilot" className="btn btn-sm public-jump">Join the pilot</a>
      </header>
      <main className="public-main">
        <article className="public-article">
          <h1>{content.title}</h1>
          {paras.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </article>
        <aside id="pilot" className="panel public-form" aria-labelledby="pilot-h">
          <h2 id="pilot-h">Join the pilot</h2>
          <p className="sub-line" style={{ marginBottom: 16 }}>
            Ten teams, one asset each, every post tracked to a lead source. Demo build: your details go to the demo database only.
          </p>
          <LeadForm slug={slug} utmContent={utmContent} />
        </aside>
      </main>
    </>
  );
}

export default function Page(props: PageProps<"/a/[slug]">) {
  return (
    <Suspense fallback={<main className="public-main" aria-busy="true" />}>
      <Source {...props} />
    </Suspense>
  );
}
