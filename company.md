# company.md — Brand & Product Context

> **How the app uses this file:** loaded as system context for every generation step (Understand → Choose channels → Adapt → Track). It tells the model *who is speaking*, *what we sell*, *what we may and may not claim*, and *how links are tagged*.
> When a customer runs their own content through the system, they swap this file for their own `company.md` using the same headings. The schema stays the same; only the content changes.
> Confidence tags: **[Certain]** = sourced fact · **[Likely]** = strong inference · **[Guessing]** = assumption to validate.

---

## 1. Identity

| Field | Value |
|---|---|
| Working name | **Loopcast** (placeholder — rename before demo if you like) |
| One-liner | Turn one piece of B2B content into tracked reach and real leads, across every channel your buyers use, with one approval click. |
| Category | AI content distribution + lightweight attribution |
| Stage | Prototype heading into a pilot; **raising pre-seed (not yet closed)**. Sandbox publishing only, clearly labelled. |
| First use case | The engine distributes content about **itself** (dogfooding). Every hook, channel choice and link in the demo is for Loopcast. |
| Stack | Next.js on Vercel · Supabase (assets, approvals, links, click + lead events) · LLM for adaptation |

## 1b. Use case #1 (default campaign)

The engine's first job is to **promote itself**. Default campaign brief:

| Field | Value |
|---|---|
| Source asset | The engine's own build story + demo (to be supplied: a demo video/screen recording and a 300–600 word "how it works" write-up). **Required before generation.** |
| Objective | Pilot sign-ups (lead gen) + credibility with GTM engineers |
| Core trio (matches the brief's example, always generated first) | **LinkedIn post + email newsletter + short-form video script** |
| Lanes | **Headline: (1) B2B buyers (companies, agencies, B2B brands) on LinkedIn + newsletter**: distribution + lead-source proof. (2) GTM engineers on LinkedIn: the taste/how the AI decides (amplifier). (3) Creators on Instagram + YouTube: the one-shot view (hooks → links → schedule → upload) (secondary reach lane) |
| Link destination | Every tracked link points **back to the source asset page** (the "how it works" article/demo), which has the pilot sign-up form with a required free-text "How did you hear about us?" field |
| Detail | See `icp.md` §6a |

**Product promise per lane must be honest about the demo.** Scheduling and uploading are shown as a **simulated, clearly labelled workflow** in the demo. Live posting would use official APIs (YouTube Data API; Instagram Graph API for Business/Creator accounts; LinkedIn's API, which has restricted access) and needs platform approval [Likely]. Do not claim "auto-uploads to Instagram" until it's real.

## 2. The problem we solve

- [Certain] B2B teams have already built strong content production engines with AI. What they lack is distribution. CMI's 2026 research found that AI adoption is close to universal, but performance gains are not. (CMI / MarketScale, 2026)
- [Certain] Output is roughly one blog post a week and a social post every other day. Only 11% of teams name blogs as their top impact driver, while social (32%) and video (16–21%) lead. (Benchmarker × Contentful, 2026, n=321 NA B2B SaaS leaders)
- [Certain] Only 35% of B2B marketers have a scalable content model. Two in three still produce ad hoc. (Semrush via Powered by Search)
- [Certain] Attribution software misses most of the real buyer journey. A 12-month study found a 90% gap between software attribution and self-reported data for dark-social channels. (Recast)
- [Likely] The result: a team publishes once, shares one link, and can't tell leadership which channel produced which lead.

## 3. What Loopcast does (the 4-step loop)

1. **Understand.** Ingest an article, transcript, report or post, plus `company.md` + `icp.md` + the campaign objective. Extract the core claim, 3–5 proof points (quoted from the source only), the audience and the desired action.
2. **Choose channels.** Score each channel against the selected ICP and objective (see `icp.md` §4 routing matrix), and write one sentence on *why* each channel is chosen or skipped.
3. **Adapt & distribute.** Generate a platform-native asset per channel using the matching platform persona. Every asset goes to an **approval queue** (approve / edit / reject). Nothing is scheduled or published without approval.
4. **Track & improve.** Each approved asset gets a unique tracked link (UTM + short code). Clicks and lead-form submissions are logged per link. A required "How did you hear about us?" field captures self-reported source. The system then recommends the next distribution action.

## 4. Positioning

**For** GTM builders (lean B2B marketing teams of 1–6, founders, agencies) and educator-creators who run on content,
**who** publish good long-form content but can't distribute it widely or prove what it produced,
**Loopcast is** a distribution loop
**that** turns one asset into approved, channel-native posts with a tracked link on every one, and tells you what to do next.
**Unlike** repurposing tools (Lately, Distribution.ai, Repurpose.io) that stop at "posted + engagement", or attribution suites (Dreamdata, HockeyStack) that need a data team and enterprise budget,
**we** close the loop from *asset → link → lead source → next action* for a team of one.

Pitch line: **"Lately's output, Dreamdata's question, for a team of one."**

## 5. Competitive landscape

| Player | What they do | Gap we exploit |
|---|---|---|
| Distribution.ai | Long-form → dozens of assets, review/edit/schedule dashboard | [Likely] Attribution to *leads* is not the core |
| Lately.ai | Repurposing + scheduling + analytics, learns from social engagement; from ~$49/mo | [Likely] Optimises for engagement, not lead source |
| Tofu | Brand/persona-personalised B2B repurposing, custom pricing | [Guessing] Enterprise-leaning; heavy setup |
| Goldcast | Webinar hosting + repurposing + pipeline analytics | Webinar-first only |
| Repurpose.io / Opus Clip / Castmagic | Video/podcast → clips | Format conversion, no lead loop |
| Buffer / Hootsuite | Scheduling | No adaptation intelligence or lead mapping |
| Dreamdata / HockeyStack | B2B revenue attribution (HockeyStack from ~$2,200/mo) | Needs CRM + data maturity; doesn't create or distribute |

## 6. Voice & tone

- **Sound like** a sharp growth marketer talking to a peer: specific, numerate, a little opinionated, never hype-y.
- **Do:** lead with the insight, use concrete nouns, short sentences, one idea per line on social.
- **Don't:** "game-changer", "revolutionise", "unlock", "in today's fast-paced world", emoji walls, engagement bait ("Agree?"), fake urgency.
- Reading level: plain English. Indian and global B2B audiences, so avoid US-only idioms.

## 7. Messaging pillars

1. **Distribution is the bottleneck now, not creation.**
2. **One asset, many native shapes.** Adapting to the platform is not the same as copy-paste.
3. **Every link tells you something.** Per-channel tracking plus self-reported source = honest attribution.
4. **Human approves, machine does the rest.** One approval step, zero unapproved publishing.

## 8. Claims policy (hard rules for the model)

- **Never fabricate performance figures.** No invented reach, CTR, lead counts, testimonials or customer names.
- Stats in generated assets may come **only** from (a) the source asset being distributed, or (b) the sourced benchmarks in §2 / `icp.md`, with attribution.
- Demo/sandbox metrics must carry the label **"SIMULATED — sandbox data"** or come from real test clicks.
- Respect platform rules: no auto-DMs, no mass-tagging, no posting into communities that ban self-promotion. Use community-native formats (value first, link only where allowed).
- Respect content rights: only distribute content the user owns or has permission to repurpose.

## 9. Calls to action (pick per objective)

| Objective | Primary CTA | Destination |
|---|---|---|
| Awareness | "Read the full report" | Source asset (tracked) |
| Engagement | "Which of these 3 do you see most?" (genuine question) | Native comments |
| Lead gen | "Get the benchmark sheet" / "Book a 15-min teardown" | Landing page with lead form + HDYHAU field |

## 10. Tracking conventions

**UTM schema (lowercase, hyphenated):**
```
utm_source   = linkedin | newsletter | youtube | instagram | reddit | slack-community | x
utm_medium   = organic-social | email | short-video | community | founder-post
utm_campaign = <asset-slug>-<yyyymm>          e.g. b2b-outreach-benchmark-202612
utm_content  = <persona-id>-<variant>          e.g. li-founder-a
```
**Short link:** `/{code}` → 302 to UTM'd URL, logs `{code, ts, referrer, ua}` to Supabase.
**Lead source mapping:** `lead.source = link.utm_source` (first touch) + `lead.hdyhau` (free text, required). If they disagree, keep both. That disagreement is the dark-social signal.

## 11. Next-action rules (v1, deterministic)

| Signal (per channel, after ≥48h or ≥50 clicks) | Recommendation |
|---|---|
| High CTR, low lead conversion | Fix the landing page or offer; keep the channel |
| Low CTR, high comments | Hook works, CTA doesn't → rewrite CTA, repost as a native document/carousel |
| Leads cite a channel in HDYHAU that has no clicks | Dark social → double down (founder posts, communities) |
| Channel below 25% of best channel's clicks twice | Pause; reallocate to top channel with a new angle |
| Top channel | Make a second asset from the same source (new hook, same proof) |
| Day 7+ (always) | **Evergreen round:** re-distribute the same asset with a new hook and format on the best channel, and resurface unused proof points as standalone posts. This is how the engine stops "publish once and move on" and gets more out of underused ideas |

**Engagement capture (sandbox):** clicks and leads are logged automatically via short links and the form. Likes, comments, saves and shares are entered per post in the dashboard and shown with the badge **"manually entered"**. Demo seed data carries **"SIMULATED"**. Real and simulated numbers are never mixed in one total.

## 12. GTM study: how similar businesses grew

### 12.1 Case table

| Company | What it sells | Primary GTM motion | Key evidence | Lesson for Loopcast |
|---|---|---|---|---|
| **OpusClip** | Long video → short clips | Freemium PLG for creators. Unbundled a single feature users kept asking for. | [Certain] Its first livestream product got about 200 users in 3 months. The clipping feature alone found 1,000 users in 3 days and 5M signups in 7 months. It later passed 6M users and eight-figure ARR. Ran UGC contests (#OpusClipandGrow). Later added B2B payment for enterprise. | Lead with **one painfully specific job** ("one asset → tracked posts"), not a platform. Free tier + "post one thing a day free" lowers the barrier. Creators spread it. |
| **Castmagic** | Audio/video → content assets | Founder LinkedIn first, AppSumo launch, then creator affiliates | [Certain] Grew mainly through organic social, with the founder focused on LinkedIn and other platforms paused. AppSumo gave a big early boost. Affiliates drove ~$200K revenue in year one. Reported $1.4M ARR in 10 months via creator-led distribution (third-party claim). Targeted adjacent niches: podcasters, marketers, agency owners. | **One platform first.** Use creators as an **affiliate channel**, not just as customers. Lifetime-deal marketplaces buy early cash + reviews (but attract deal-hunters). |
| **Taplio** (lempire) | LinkedIn AI writing + scheduling | Creator-led + portfolio distribution; social proof from big LinkedIn creators | [Certain] Sister tool Tweet Hunter + Taplio reached ~$3.5M ARR in 2 years, selling to creators, freelancers and founders. Pricing $39/$69/$199. Uses customer case studies (ColdIQ: LinkedIn drove $7M+ ARR) as webinars. | **Your customers' wins are your content.** Run "how X got pipeline with Loopcast" sessions. Tiered self-serve pricing. |
| **Lately.ai** | Long-form → social posts | Dogfooding + marketplace partnership (Hootsuite app store) | [Certain] Claims no cold calls, cold emails or paid ads: "We use Lately to market Lately", with a claimed 98% sales conversion (self-reported). Lives inside Hootsuite as a free app. | **Dogfood publicly.** The first use case (engine markets itself) is a proven GTM, not just a demo. Integrations into existing schedulers = borrowed distribution. |
| **HockeyStack** | B2B attribution | Founder-led LinkedIn + data-driven content + internal/external influencers | [Certain] First customers came from LinkedIn with under 100 followers. Co-founders posted every day to dominate LinkedIn first. HockeyStack Labs (data content/newsletter) became their "golden goose". Partnered with external influencers like Dave Gerhardt. | **Proprietary data = content moat.** Publish a "Distribution Benchmark" from anonymised Loopcast link data. Founder posts daily on LinkedIn. |
| **Dreamdata** | B2B attribution | Sales-led → product-led (free plan) | [Certain] $0 free plan, paid from ~$750/mo usage-based. Moving to PLG produced "an explosion" of accounts and higher SQL→won conversion. | **Free tier for tracking** (links + lead-source map) as the wedge; charge for AI adaptation and recommendations. |

### 12.2 Cross-case insights
1. **Wedge with one job, then expand.** OpusClip (clipping) and Castmagic (show notes) won by doing one thing in one click. → Loopcast's wedge: *"paste an asset → get 3 approved, tracked posts."*
2. **Pick one channel and dominate it before diversifying.** Castmagic and HockeyStack both went LinkedIn-first. → Loopcast: LinkedIn for GTM builders first, Instagram/YouTube creators second.
3. **Dogfooding is the GTM.** Lately markets Lately, and HockeyStack's attribution story is told with its own data. → Loopcast's demo *is* its launch campaign, and its tracked links are its proof.
4. **Creators are distribution, not just customers.** Castmagic affiliates, OpusClip contests, Taplio's creator testimonials. → Creator ICP (ICP-E) = affiliate + case-study channel.
5. **Data products create content.** HockeyStack Labs, Dreamdata benchmarks. → Aggregate (anonymised, opt-in) "which channel actually drove leads" data into a quarterly benchmark.
6. **Free tier on the measurement layer** (Dreamdata) lowers trust barriers. Paid tier on the "do it for me" layer.
7. **Borrowed distribution via marketplaces** (Hootsuite app store, AppSumo). → Later: Buffer/Hootsuite/HubSpot app listings.

### 12.3 Proposed Loopcast GTM (pilot phase)
| Phase | Motion | Target ICP | Proof metric |
|---|---|---|---|
| 0 (now) Pilot | Dogfood: engine distributes its own launch; founder posts daily on LinkedIn; 10 hand-picked pilot users | A, B | Tracked leads per channel from our own links |
| 1 Wedge | Free tier: tracked links + lead-source map. Paid: AI adaptation + next-move engine | A, B, C | Free→paid conversion |
| 2 Creator loop | Affiliate program + "1→10 system" templates for creators | E | Affiliate-sourced signups |
| 3 Data moat | Quarterly "B2B Distribution Benchmark" from opt-in data | B, D | Report-sourced leads (tracked by our own system) |
| 4 Borrowed reach | Integrations / app-store listings | C, B | Integration installs |

### 12.4 Funding & pilot framing (for incubators/partners)
- Current status: **raising pre-seed (not yet closed)**; pilot launching.
- Use precise language: "Raising our pre-seed; pilot opens [month]." If there is a signed term sheet or commitment: "Pre-seed committed, closing [month]."
- Avoid "we're going to receive a pre-seed" without a signed commitment. It states an outcome as fact, and it doesn't solve the money-assumption worry either.
- To stop incubators assuming you can pay, **state the pilot terms directly**: e.g., "Pilot is free for the first 10 teams in exchange for case-study rights."

## 13. Glossary
- **Asset:** the original long-form piece. **Derivative:** a channel-native output.
- **HDYHAU:** "How did you hear about us?". Self-reported attribution.
- **Dark social:** discovery that tracking can't see (DMs, word of mouth, communities, podcasts).

---
**Sources:** Benchmarker × Contentful 2026 B2B SaaS Content Benchmarks; CMI 2026 B2B research (via MarketScale); Semrush 2025 (via Powered by Search); Recast HDYHAU study; Distribution.ai, Lately.ai, Tofu, Goldcast, Repurpose.io public pages; G2 (HockeyStack pricing).
