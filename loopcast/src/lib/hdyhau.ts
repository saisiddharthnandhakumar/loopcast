/** Map a free-text "How did you hear about us?" answer to a channel (company.md §10). */
const RULES: [string, RegExp][] = [
  ["linkedin", /linked\s?in|\bli\b/i],
  ["newsletter", /newsletter|e-?mail|inbox/i],
  ["youtube", /you\s?tube|\byt\b|shorts?\b/i],
  ["instagram", /insta|\breel|\big\b/i],
  ["community", /slack|reddit|discord|community|forum|group/i],
  ["word-of-mouth", /friend|colleague|co-?worker|referr|word of mouth|told me|recommended|boss|manager|team ?mate|forward/i],
  ["podcast", /podcast/i],
  ["x", /twitter|\bx\.com|tweet|\bon x\b/i],
  ["search", /google|search|chatgpt|perplexity/i],
];

export function classifyHdyhau(text: string): string {
  for (const [channel, re] of RULES) if (re.test(text)) return channel;
  return "other";
}

export const CHANNEL_NAME: Record<string, string> = {
  linkedin: "LinkedIn",
  newsletter: "Newsletter",
  youtube: "YouTube",
  instagram: "Instagram",
  community: "Communities",
  "word-of-mouth": "Word of mouth",
  podcast: "Podcast",
  x: "X",
  search: "Search",
  other: "Other",
  direct: "No tracked link",
};
