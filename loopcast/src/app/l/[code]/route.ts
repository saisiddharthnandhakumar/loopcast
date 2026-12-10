import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { db, schema } from "@/lib/db";

/**
 * Short link (company.md §10): /l/{code} → 302 to the UTM'd source page, logging
 * {code, ts, referrer, ua} as a real click. A first-touch cookie keeps the code for the form.
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/l/[code]">) {
  const { code } = await ctx.params;
  const [link] = await db.select().from(schema.link).where(eq(schema.link.code, code));
  if (!link) return new Response("This link doesn't exist or was removed.", { status: 404, headers: { "content-type": "text/plain" } });

  const ua = request.headers.get("user-agent");
  // link unfurlers and crawlers aren't people; don't count them
  const bot = /bot|crawl|spider|preview|slurp|facebookexternalhit|linkedinbot|embedly|whatsapp|slack/i.test(ua ?? "");
  if (!bot)
    await db.insert(schema.click).values({ code, referrer: request.headers.get("referer"), ua: ua?.slice(0, 300) ?? null, origin: "real" });

  const res = Response.redirect(new URL(link.url, request.nextUrl.origin), 302);
  const headers = new Headers(res.headers);
  headers.set("cache-control", "no-store");
  if (!request.cookies.get("lc_ft"))
    headers.append("set-cookie", `lc_ft=${code}; Path=/; Max-Age=${60 * 60 * 24 * 30}; SameSite=Lax; HttpOnly${request.nextUrl.protocol === "https:" ? "; Secure" : ""}`);
  return new Response(null, { status: 302, headers });
}
