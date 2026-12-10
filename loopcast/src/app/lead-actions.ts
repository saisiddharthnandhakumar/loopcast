"use server";

import { and, eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/lib/db";
import { classifyHdyhau } from "@/lib/hdyhau";

export interface LeadState {
  ok?: boolean;
  error?: string;
  values?: Record<string, string>;
}

/** Pilot form on the source page. HDYHAU is required; first touch comes from the UTM or the short-link cookie. */
export async function submitLead(_prev: LeadState, form: FormData): Promise<LeadState> {
  const values = {
    name: String(form.get("name") ?? "").trim().slice(0, 120),
    email: String(form.get("email") ?? "").trim().slice(0, 200),
    company: String(form.get("company") ?? "").trim().slice(0, 120),
    hdyhau: String(form.get("hdyhau") ?? "").trim().slice(0, 300),
  };
  const slug = String(form.get("slug") ?? "");
  const utmContent = String(form.get("utm_content") ?? "");
  if (!values.name || !values.email || !values.hdyhau) return { error: "Name, email and “How did you hear about us?” are required.", values };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) return { error: "That email address doesn't look right.", values };

  try {
    const [content] = await db.select().from(schema.content).where(eq(schema.content.slug, slug));
    if (!content) return { error: "This page is no longer live.", values };
    let link = utmContent
      ? (await db.select().from(schema.link).where(and(eq(schema.link.utmContent, utmContent), eq(schema.link.utmCampaign, slug))))[0]
      : undefined;
    if (!link) {
      const ft = (await cookies()).get("lc_ft")?.value;
      if (ft) link = (await db.select().from(schema.link).where(and(eq(schema.link.code, ft), eq(schema.link.utmCampaign, slug))))[0];
    }
    await db.insert(schema.lead).values({
      contentId: content.id,
      code: link?.code ?? null,
      name: values.name,
      email: values.email,
      company: values.company || null,
      hdyhau: values.hdyhau,
      hdyhauChannel: classifyHdyhau(values.hdyhau),
      source: link?.utmSource ?? null,
      origin: "real",
    });
  } catch (e) {
    console.error(e);
    return { error: "Couldn't save your details. Try again in a moment.", values };
  }
  revalidatePath("/results");
  return { ok: true };
}
