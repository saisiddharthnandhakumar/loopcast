# Loopcast: content distribution engine

Loopcast turns one piece of B2B content into posts made for each channel. Each post is approved by a person, then scheduled with its own short link. Loopcast tracks which channel each lead came from and recommends the next move.

**Live:** https://loopcast-alpha.vercel.app (Vercel production, Neon Postgres)

| Path | What's in it |
| --- | --- |
| `company.md`, `icp.md`, `engine-prompt.md` | The sources of truth: brand, audiences and engine rules. Copies sit in `loopcast/brand/`, and the app reads those. |
| `PLAN.md` | Screen map, flow, data model and design direction |
| `loopcast/` | The app: Next.js 16, Neon Postgres and Drizzle |

## Run it locally

You need Node 20+ and a Neon (or any Postgres) database.

```bash
cd loopcast
cp .env.example .env.local   # set DATABASE_URL to your Neon connection string
npm install
npm run db:migrate
npm run dev
```

Open http://localhost:3000. To see everything filled in, click **Load demo** at the bottom of the sidebar. **Reset** deletes the campaign and takes you back to an empty brief.

| Variable | Meaning |
| --- | --- |
| `DATABASE_URL` | Postgres connection string (required) |
| `LLM_PROVIDER` | `mock` (default). Every generation step goes through one `generate()` function in `src/lib/engine/generate.ts`, so plugging in a real model changes one file. |

## The flow

1. **Brief.** Paste an article, transcript or report, or use the sample article. Then pick the objective, the primary audience and the lanes.
2. **Channels.** The engine pulls out the core claim and the proof points, quoted word for word. It then picks audience and platform together, gives one line on why for each, and a reason for every platform it skips.
3. **Assets.** One post per channel, in that channel's format, with three hook options, one CTA and a self-check. A person approves, rejects, edits or regenerates each post. Approving a post creates its tracked short link.
4. **Calendar.** Only approved posts can be scheduled. Each gets a suggested time in the audience's time zone, with the reason. You can drag a post or set its time, and "Publish (simulated)" records the publish.
5. **Results.** Clicks, engagement and leads per channel and per post. "How did you hear about us?" answers sit next to the link each lead used. The next action comes from the rules in company.md §11.

## What's real and what's simulated

| Real | Simulated or mocked, and labelled in the UI |
| --- | --- |
| The database, every approval, edit, rejection and schedule change | **Generation.** The `mock` provider builds posts from the source text using the brand rules. It's deterministic: no model is called. |
| Short links `/l/<code>`: each logs a click (bots and link previews are skipped), redirects with UTM tags and sets a 30-day first-touch cookie | **Publishing.** Nothing is posted to any platform. "Publish" records a simulated publish and is labelled "Simulated". |
| The source page `/a/<slug>` and its pilot sign-up form, with a required "How did you hear about us?" question | **Sample data.** "Simulate day N" and Load demo add clicks, engagement and leads marked "Sample data". They're never added to real numbers, and Results has separate Real and Sample views. |
| Lead attribution: first tracked link vs the person's own answer. Both are kept when they disagree. | **Engagement.** Platforms don't share impressions or likes without their APIs, so likes, comments, saves and shares are typed in by hand and shown as "Manually entered". |
| The recommendation rules, run on whichever view is open | Sample leads use role labels and `@loopcast.invalid` emails, never invented people. |

Nothing is published without a person's approval. Load demo approves the drafts on behalf of the person who clicked it, says so before it runs, and leaves one post waiting for review.

## Two-minute demo script

**Before you start:** open https://loopcast-alpha.vercel.app and click **Load demo**, then confirm. It takes a few seconds. Optionally, open the short link of the published LinkedIn post (Results → By post) in a private window.

| Time | Screen | Do | Say |
| --- | --- | --- | --- |
| 0:00 | Brief | Show the sample article and the objective set to Inbound leads | "Teams publish once, share one link and can't say which channel produced a lead. Loopcast starts from one asset." |
| 0:15 | Channels | Scroll the proof points, then the plan and the skipped platforms | "It quotes proof points word for word and picks audience and platform together. Every choice has a reason, and so does every platform it skips." |
| 0:35 | Assets | Open the YouTube long-form post, which is still waiting. Show the three hooks, the preview and the self-check. Click **Approve**. | "Each post is native to its channel. Nothing moves on without a human. Approving it creates its tracked link." |
| 0:55 | Calendar | Point at a suggested time and its reason. Drag a post to another day. | "Times are chosen for the audience's time zone. Publishing is simulated in the pilot, and it says so." |
| 1:15 | Results | Show the Sample data label, then the clicks by channel and the Next action panel | "Every number here is labelled sample data. The top recommendation: leads keep naming communities where we never posted a link. That's dark social, and most dashboards never see it." |
| 1:40 | Results → Leads | Show a row where the link and the answer disagree. Switch to Real data. | "We keep both the link and what people say. Real data stays separate, and the rules won't recommend anything until there's enough of it." |
| 1:55 | — | — | "One asset in, approved posts out, and a loop that tells you what to do next." |

**Afterwards:** click **Reset** to start from an empty brief, or **Load demo** again to restore the demo.
