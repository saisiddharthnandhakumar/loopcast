import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Campaign, SourceAsset } from "./types";

const brandDir = path.join(process.cwd(), "brand");
const read = (f: string) => readFileSync(path.join(brandDir, f), "utf8");

/**
 * Builds the exact system prompt from brand/engine-prompt.md, with company.md, icp.md,
 * the source asset and the campaign injected at the {{...}} slots.
 * The mock provider doesn't need it; a real LLM provider sends it as the system message.
 */
export function buildSystemPrompt(source: SourceAsset, campaign: Campaign): string {
  const template = read("engine-prompt.md").split(/^---$/m).slice(1).join("---").trim();
  return template
    .replace("{{company.md}}", read("company.md"))
    .replace("{{icp.md}}", read("icp.md"))
    .replace("{{asset_text_or_transcript}}", `${source.title}\n\n${source.body}`)
    .replace("{{awareness | engagement | leads}}", campaign.objective)
    .replace('{{default: "use-case-1-self-promotion"}}', campaign.useCase)
    .replace("{{optional list, else you choose}}", campaign.primaryIcp)
    .replace("{{optional list, else you choose}}", "you choose")
    .replace("{{url}}", campaign.landingUrl)
    .replace("{{asset-slug-yyyymm}}", campaign.campaignSlug);
}
