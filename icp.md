# icp.md: Ideal Customer Profiles, Platform Behaviour & Language

> **How the app uses this file**
> 1. **Understand:** pick an ICP from §2, or build a new one with the template in §1 if the asset targets someone else.
> 2. **Choose channels:** use the routing matrix in §4. Write one line of *why* per channel, tied to the ICP's psychographics.
> 3. **Adapt:** for each channel, combine **ICP × Platform**: the ICP's *reason for using that format* (§2) plus the platform's *behaviour and language rules* (§3).
> 4. **Track:** each platform has a fixed `utm_source / utm_medium` and a primary metric (§3).
>
> **Why two layers:** the ICP tells you *who* they are and *why* they'd care. The platform tells you *how that same person behaves and reads in that place*. A VP of Marketing is the same person on LinkedIn and on Reddit, but they read, react and trust differently in each.
>
> **B2B note:** in B2B, demographics alone don't predict buying. Role, seniority and company context (firmographics) matter more, so every ICP has both.
>
> Confidence: **[Certain]** sourced · **[Likely]** strong inference · **[Guessing]** assumption to validate. All benchmarks are external industry averages, **never Loopcast performance**.

---

## 1. ICP template (use for ANY new case)

Every ICP, existing or new, must be filled in with exactly these blocks:

```
ICP-<letter>: "<memorable name>"

DEMOGRAPHICS      age band · location/market · role & seniority · education/background · gender skew only if sourced
FIRMOGRAPHICS     industry · company size · stage/revenue · team size · tools already used
PSYCHOGRAPHICS    goals · fears/pains · values & beliefs · how they judge credibility · content diet (who/what they read)
                  · buying trigger · objections
FORMAT FIT        for each platform: why THIS person would consume THIS format there (the job the format does for them)
WIN CONDITION     what "success" looks like to them in one sentence
DISQUALIFIERS     who looks similar but isn't a fit
```

**How the model fills in a new ICP from any asset:**
1. Read the asset. Who is it written *for* (role, seniority), and what decision does it help them make?
2. Infer firmographics from the topic (e.g., "SDR outreach benchmarks" → sales-led B2B companies, 20–500 people).
3. Infer psychographics from the asset's promise (what fear does it relieve, what status does it give?).
4. Tag every inferred field **[Guessing]** unless the user or a source confirms it.
5. Write FORMAT FIT for each platform in §3, then send to routing (§4).

---

## 2. ICPs

### ICP-A: "The Solo Founder-Marketer" (go-to-market beachhead)

**Demographics**
- Age 26–40 [Likely]. Metro India (Bengaluru, Mumbai, Delhi NCR, Pune) or global remote, often selling to US/EU [Likely].
- Founder/CEO or co-founder. Technical or ex-consulting/ex-product background. Usually MBA or engineering grad [Guessing].

**Firmographics**
- Seed to Series A B2B SaaS, 5–40 people, under ₹20 Cr ARR. No dedicated marketer, or one junior hire.
- Tools: Notion, LinkedIn, Canva, ChatGPT/Claude, maybe HubSpot free.
- [Certain] A typical early Indian SaaS content setup costs ₹70K–₹1.5L/mo for a writer plus ₹15–30K/mo for distribution (CodingClave 2026), and many founders can't justify it yet.

**Psychographics**
- *Goals:* be seen as the expert in their niche; get inbound demos without hiring.
- *Fears:* looking "salesy" or cringe in public; wasting time on posts that get 40 likes from friends.
- *Values:* speed, leverage, authenticity. Hates corporate tone.
- *Credibility test:* "Has this person actually built something?" They trust operators over gurus.
- *Content diet:* LinkedIn founder posts, Lenny's/SaaStr-style newsletters, X, YC/indie-hacker communities, podcasts.
- *Trigger:* fundraise prep, an investor asking "where do leads come from?", first marketing hire.
- *Objections:* "AI posts sound generic"; "I don't have time to approve things."

**Format fit**
| Platform | Why they'd consume/produce it there |
|---|---|
| LinkedIn founder post | It's their stage. [Certain] Founders who post consistently see 33% more leads (LinkedIn Founder-Led Playbook via SEJ). They read posts to benchmark themselves against peers. |
| Communities | They lurk there for unfiltered operator truth. Posting there earns credibility a brand page can't. |
| Short video | Good for personality, but they only do it if it takes minutes, not hours. |
| Newsletter | Only if they already have a list; otherwise it's a later channel. |

**Win condition:** "One good piece turned into a week of posts in my voice, and I know which one got me demos."
**Disqualifiers:** pre-product, B2C, solo creators selling courses.

---

### ICP-B: "The Lean Content / Demand-Gen Lead" (core revenue ICP, demo default)

**Demographics**
- Age 27–38 [Likely]. US/EU/India; works remote or hybrid.
- Content Marketing Manager, Head of Content, or Demand Gen Manager. Mid-level; reports to VP/Head of Marketing (the economic buyer).
- Background in journalism, agency or SEO [Guessing].

**Firmographics**
- Series A–C B2B SaaS, 40–500 people, marketing team of 2–6.
- Tools: HubSpot/Marketo, GA4, Webflow, a scheduler (Buffer/Hootsuite), maybe an attribution tool.
- [Certain] Teams average about one blog post a week. Only 11% name blogs as the top impact driver, vs. 32% social (Benchmarker × Contentful 2026, n=321).

**Psychographics**
- *Goals:* prove content drives pipeline; get budget renewed; look strategic, not "the blog person".
- *Fears:* the board/CMO asking "how does content drive growth?" with no answer. [Certain] This exact tension is named by Contentful's CMO in the 2026 benchmark.
- *Values:* craft, data-backed storytelling, efficiency.
- *Credibility test:* methodology, sample size, named sources. They spot fluff instantly.
- *Content diet:* CMI, MarketingProfs, Animalz, LinkedIn marketing voices, B2B newsletters, webinars.
- *Trigger:* launch of a big report/ebook, QBR, attribution fight with sales.
- *Objections:* "Will it stay on-brand?"; "Does this replace or fight our attribution tool?"

**Format fit**
| Platform | Why they'd use it |
|---|---|
| LinkedIn carousel / document | Report data needs visual chunks. A carousel lets one report become 8 shareable insights. |
| LinkedIn employee/exec post | They need execs to amplify. [Certain] Employees drive about 30% of a company's LinkedIn engagement (Cognism). |
| Newsletter | Their owned, highest-intent channel. [Certain] B2B newsletters average 38.6% open / 3.42% CTR, the best of all B2B email types (Tofu 2026). |
| Short video | Turns report highlights into top-of-funnel reach they can't get from text. |
| Communities | Secondary. Useful for raw-data discussion, risky for brand. |

**Win condition:** "A channel-by-lead-source table I can paste into my QBR deck."
**Disqualifiers:** enterprise teams with a mature Dreamdata/HockeyStack setup and a dedicated ops person (pitch as a complement only).

---

### ICP-C: "The B2B Content Agency Lead"

**Demographics**
- Age 25–40 [Likely]. India agency hubs (Mumbai, Bengaluru, Delhi) serving global SaaS, or small US/UK shops.
- Agency founder, account director or client partner. Creative or ad background [Guessing].

**Firmographics**
- Boutique B2B content/social/growth agency, 3–30 people, 5–20 retainer clients.
- Tools: Canva, Notion/ClickUp, schedulers, Google Workspace, client-shared analytics.

**Psychographics**
- *Goals:* protect margin; scale clients without hiring; win renewals.
- *Fears:* the monthly "what did we actually get?" client call; burnt-out writers.
- *Values:* speed, polish, making the client look good.
- *Credibility test:* "Will my client think this is our work, and is it brand-safe?"
- *Content diet:* agency Twitter/LinkedIn, tool comparison blogs, YouTube tutorials.
- *Trigger:* new client onboarding, retainer renewal, a team member quitting.
- *Objections:* "Can I white-label it?"; "Multiple brands in one account?"

**Format fit**
| Platform | Why they'd use it |
|---|---|
| Short video | Clients pay a premium for video. Clipping webinars is a high-value, low-effort deliverable. |
| LinkedIn (client founder voice) | Ghostwriting is their core service. They need voice consistency per client. |
| Newsletter | A recurring retainer deliverable that's easy to report on. |
| Communities | Rarely; clients fear brand risk. |

**Win condition:** "Swap the brand file, run it, and hand the client a monthly distribution report."
**Disqualifiers:** B2C influencer/creator agencies.

---

### ICP-D: "The Expertise-Led Services Firm"

**Demographics**
- Age 35–55 [Likely]. Senior and conservative. Global or Indian metros.
- Partner/principal who owns business development, plus a marketing manager who does the work.
- Chartered/consulting/legal/finance background.

**Firmographics**
- B2B consulting, research, advisory, IT services; 20–500 people.
- [Certain] Professional services is the most represented industry on LinkedIn, with 23M+ members (Cognism).

**Psychographics**
- *Goals:* be the cited authority; turn insight into referrals.
- *Fears:* reputational risk; anything that looks cheap, viral or salesy.
- *Values:* rigour, discretion, relationships.
- *Credibility test:* depth, data, the firm's name, peer endorsements.
- *Content diet:* industry reports, trade newsletters, LinkedIn long posts, conferences.
- *Trigger:* annual report season, conference talks, new practice launch.
- *Objections:* "Compliance must approve everything"; "We don't do TikTok."

**Format fit**
| Platform | Why they'd use it |
|---|---|
| LinkedIn partner post | Partners' personal credibility is the product. Long-form, POV-led posts fit how they want to be seen. |
| Newsletter | Client-retention channel. Readers expect depth. |
| Short video | Only as a calm talking-head explainer. No trends, no memes. |
| Communities | Skip. Low fit with their brand risk appetite. |

**Win condition:** "Leads say 'I saw your partner's post' and we can count them."
**Disqualifiers:** firms with no original insight to share.

---

### ICP-E: "The Educator-Creator" (reach multiplier; Instagram/YouTube-native)

**Demographics**
- Age 20–32 [Likely]. India tier-1/tier-2 cities plus global English-speaking audiences.
- Solo creator or 2–5 person creator business teaching marketing, GTM, AI tools, careers or business. Often a working professional, student or ex-agency person with a side audience [Guessing].

**Firmographics**
- Creator-as-a-business: income from brand deals, courses, cohorts, communities, consulting.
- Tools: CapCut, Canva, Notion, Instagram/YouTube Studio, link-in-bio tools, maybe Beehiiv.
- [Certain] Instagram is effectively tied with LinkedIn on efficiency for B2B-oriented marketers (77.2% use it, 57.2% name it best-results, efficiency 0.74 vs. LinkedIn's 0.70). The survey skews to agencies and services firms (DesignRush 2026).

**Psychographics**
- *Goals:* grow followers fast, post consistently, convert audience to course/cohort/sponsor revenue.
- *Fears:* burnout from daily posting; the algorithm "killing" reach; running out of ideas.
- *Values:* speed, trends, aesthetics, being first. Very hook-literate; they study what goes viral.
- *Credibility test:* "Will this format perform?" They trust results screenshots and other creators.
- *Content diet:* Reels/Shorts by other creators, YouTube breakdowns, creator newsletters, X.
- *Trigger:* a viral post they can't follow up, a course launch, a brand deal needing proof of reach.
- *Objections:* "AI content flops on Instagram"; "Will it sound like me?"; price sensitivity.

**Format fit**
| Platform | Why they'd use it |
|---|---|
| Instagram Reels + carousels | Home turf. Carousels teach and get saved; Reels drive discovery. |
| YouTube (Shorts + long-form) | Shorts for reach; long-form is their "source asset" to chop into dozens of clips. |
| LinkedIn | Growing secondary channel for B2B-topic creators wanting brand deals with SaaS companies. |
| Newsletter | Owned list to escape algorithm risk, so a strong retention pitch. |

*Core workflow pain (use case #1):* creators run **3–5 platforms with 4–6 tools** (CapCut, Canva, a scheduler, link-in-bio, Notion, YouTube Studio) [Likely]. They want **one-shot view: hooks → tracked links → schedule → upload**, for Instagram and YouTube at once.
**Win condition:** "One screen: I see every hook, every link and every scheduled post across Instagram and YouTube, and I know which link sold my cohort."
**Disqualifiers:** entertainment/lifestyle creators with no B2B, education or business angle (out of scope for a B2B brief).
**Strategic note:** [Likely] Creators are a **reach channel more than a revenue ICP**: lower willingness to pay, high churn. Their value is distribution. A creator using the engine becomes a public case study for the GTM-builder ICPs.

---

### ICP-F: "The GTM Engineer" (LinkedIn early adopters; taste-makers)

**Demographics**
- Age 22–35 [Likely]. Global remote, with strong clusters in India, the US and Europe.
- Title: GTM Engineer, Growth Engineer, RevOps/Marketing Ops, technical founder, automation freelancer. Ex-SDR, ex-developer or no-code builder [Likely].

**Firmographics**
- Works at B2B SaaS (seed → growth) or runs a GTM-automation agency.
- Stack: Clay, n8n/Make/Zapier, Apollo, HubSpot, Claude/ChatGPT/Cursor/Claude Code, Supabase/Vercel [Likely].

**Psychographics**
- *Goals:* build systems, not do tasks; be known for "taste" in how they wire AI into GTM; ship workflows others copy.
- *Fears:* being replaced by a tool they didn't build; brittle automations; looking like a prompt-copier.
- *Values:* craftsmanship, open teardown, speed, leverage. Respects people who **show the build**.
- *Credibility test:* "Show me the architecture, the prompts and the data flow. Screenshots or it didn't happen."
- *Content diet:* LinkedIn GTM-engineering creators, Clay community, X tech threads, YouTube build videos, GitHub.
- *Trigger:* new AI capability, a teardown they can remix, a template drop.
- *Objections:* "Black box"; "Can I plug it into my stack (API/webhook)?"

**Format fit**
| Platform | Why |
|---|---|
| LinkedIn post / carousel | Their professional stage. Build-in-public teardowns ("how this engine picks a channel") earn saves and reposts. |
| LinkedIn native video / screen recording | "Watch it run" demos prove taste better than claims. |
| X / GitHub / communities | Technical depth, template sharing. |
| YouTube long-form | Full build walkthroughs (secondary). |

**Win condition:** "I can see how it thinks (ICP × platform × hook × link logic) and plug it into my own GTM stack."
**Disqualifiers:** non-technical buyers who want done-for-you (route to ICP-B/C).
**Role in use case #1:** early adopters and amplifiers. They don't sign big contracts, but their reposts reach the buyers (ICP-B/C/Brands).

### Note on "Brands" (in-house brand/marketing teams)
Brands looking for content tools map to **ICP-B** (B2B brands) or are **out of scope** (B2C consumer brands) for this B2B brief. If targeted, treat them as ICP-B with an "in-house brand manager" flavour: proof, approvals and brand safety first.

---

## 3. Platform behaviour & language guide

Each platform: **behaviour** (how people use it) → **language that works** → **language that fails** → **structure template** → **tracking**.

### P1. LinkedIn
**Behaviour** [Likely unless tagged]
- Mostly mobile, scrolled between meetings. Readers decide in the first 2 lines (before "…see more").
- [Certain] 1.3B members, 65M decision-makers. [Certain] 25–34 is the largest age group, at 33%+ (Sprout Social).
- The algorithm rewards dwell time and early comments. External links in the post body tend to reduce reach, so the common practice is to put the link in the first comment [Likely].
- People react to *people*. [Certain] Executive-shared content sees about 2x the engagement of brand content (NoGood, citing industry data).
- Carousels/documents get saved and shared internally ("sending this to my team").

**Language that works**
- First line: under 12 words, a number, a contrarian claim, or a confession. "We analysed 1,200 cold emails. Personalisation wasn't the winner."
- Short lines, white space, one idea per line. "I/we" first-person, lessons learned, specific nouns.
- Professional but human: plain English, no jargon walls.
- End with a *real* question that invites expertise: "What's your reply rate on 3-line emails?"

**Language that fails**
- "Thrilled to announce…", "In today's fast-paced world…", "Agree?", walls of hashtags, emoji bullets on every line, AI-sounding triads ("innovative, scalable, robust").

**Structure:** Hook (1 line) → Context (1–2) → 3 insights (1 line each) → So-what (1) → Question + CTA (link in comment).
**Length:** 120–220 words · **Hashtags:** 0–3 · **Tracking:** `linkedin / organic-social` (founder voice: `founder-post`) · **Metric:** link clicks → leads; comments from ICP titles.

### P2. Email newsletter
**Behaviour**
- Read in a morning triage. The subject line decides open vs. archive in about a second [Likely].
- Opt-in, warmer audience. They chose you, so trust is higher.
- [Certain] Opens are inflated by Apple Mail Privacy Protection, so judge on clicks and click-to-open (Omeda 2026; Stripo 2026).

**Language that works**
- Subject ≤ 45 chars, specific and benefit-led: "3-line emails beat long ones (data)".
- Preview text finishes the thought. Never repeat the subject.
- Conversational "you", like writing to one smart colleague. Short paragraphs; bold the takeaway.
- One primary CTA button with an action verb: "Get the full benchmark".

**Language that fails**
- "Newsletter #42", ALL CAPS, "Don't miss out!!!", more than 2 links, image-only emails, spam triggers ("free", "guarantee" in subjects).

**Structure:** Subject → Preview → 1-line opener → 3 takeaways (each with a "so what") → CTA button → P.S. (secondary CTA or reply prompt).
**Length:** 180–300 words · **Tracking:** `newsletter / email` · **Metric:** CTOR, clicks → leads. [Certain] B2B newsletter benchmark is about 3.4% CTR (Tofu 2026).

### P3. Instagram (Reels + carousels)
**Who's there (audience composition):** creators, early-career marketers, students, D2C/SMB owners, plus a growing slice of B2B practitioners consuming "edutainment" [Likely]. Fewer senior buyers than LinkedIn, much more reach per post [Likely].
**Behaviour**
- Thumb-scroll, often sound-off, so captions/on-screen text are mandatory.
- Swipe decision in 1–2 seconds. Saves and shares signal value, especially on carousels [Likely].
- People come to be entertained *or* taught fast. "Learn something in 30 seconds" is a native intent.
- Links aren't clickable in captions, so tracking goes via link-in-bio, story link stickers, or "comment X and I'll DM you" (only with opt-in, never auto-spam).

**Language that works**
- Creator-to-creator voice: casual, direct, second person. "You're posting wrong. Here's the fix."
- Hook formats: "3 things nobody tells you about…", "POV: you just shipped a report and nobody read it", "Steal this framework", before/after.
- Carousel: slide 1 = hook (≤ 8 words, big type), slides 2–7 = one tip each, last slide = "Save this + follow for part 2".
- Light trend-awareness and relatable humour are fine; keep the facts accurate.

**Language that fails**
- LinkedIn-corporate tone, long captions with no line breaks, "link in bio" with no reason to click, stock-photo visuals, hashtag dumps (keep 3–5 niche ones).

**Structure:** Reel 15–30s (Hook 0–2s → 3 quick beats → CTA) or 7–8 slide carousel. Caption: hook line → 2–3 lines value → CTA → 3–5 hashtags.
**Tracking:** `instagram / short-video` (Reels) or `instagram / carousel` · link-in-bio with per-post short code · **Metric:** saves + shares → bio-link clicks.

### P3b. YouTube (Shorts + long-form)
**Who's there:** the broadest mix. Learners searching "how to…", creators studying craft, founders and marketers watching breakdowns and podcasts. Search-driven, so it's the most *intent-based* of the video platforms [Likely].
**Behaviour**
- **Shorts:** swipe feed like Reels, with a slightly older and more search-adjacent audience [Guessing]. Loop and completion matter.
- **Long-form:** people *search* and *choose* to watch. Title + thumbnail decide the click; the first 30 seconds decide retention [Likely].
- Comments are real discussions; descriptions hold clickable links, which makes it the easiest video platform to track.

**Language that works**
- Shorts: same hook rules as Reels, but more "explain" than "trend": "Why your B2B content gets zero leads (in 40 seconds)".
- Long-form titles: searchable + curiosity, "How to Turn 1 Blog Post Into 10 Leads (Full System)". Thumbnail text ≤ 4 words.
- Teacher voice: clear steps, "here's exactly how", show the screen or the dashboard.

**Language that fails**
- Clickbait that the video doesn't pay off (kills retention), long intros, "smash that like button" before giving value.

**Structure:** Shorts 30–45s (Hook 0–3s → Problem → 3 steps → CTA "full breakdown linked"). Long-form: Hook (0–30s) → promise → steps with screen demo → recap → CTA.
**Tracking:** `youtube / short-video` or `youtube / long-video` · link in description (first line) · **Metric:** Shorts = completion → views on long-form; long-form = average view duration → description-link clicks.

### P3c. LinkedIn native video (optional)
Use the LinkedIn language rules (§P1) in video form: talking-head, captions on, 30–60s, GTM insight. Tracking: `linkedin / short-video`.

### P4. Communities (Reddit r/SaaS, r/marketing, r/sales; Slack/Discord groups)
**Behaviour**
- Anonymous or semi-anonymous, highly skeptical, upvotes value and downvotes promotion.
- Every sub/group has its own rules; many ban self-promo or links. **Read the rules first.**
- [Certain] 85% of B2B marketers skip Reddit, so the space is under-used (Oktopost 2026).
- Leads from here mostly show up as *dark social* (HDYHAU answers), not link clicks.

**Language that works**
- Peer-to-peer, humble, specific: "We dug into 1,200 cold emails. Sharing what surprised us. Happy to share the method."
- Full value *in the post*. Disclose affiliation ("I work on this"). Ask for others' data.
- Reddit formatting: a TL;DR at the top, bullet findings, a methodology note.

**Language that fails**
- Marketing voice, superlatives, "Check out our…", link-first posts, cross-posting identical text, fake "asking for a friend".

**Structure:** Title as question or finding → TL;DR → findings → method/caveats → open question → (link only if allowed).
**Length:** 150–350 words · **Tracking:** `reddit` or `slack-community` / `community` · **Metric:** comments/upvotes + HDYHAU mentions.

### P5. X/Twitter (optional)
**Behaviour:** fast, opinionated, founder/VC/SaaS crowd. Threads get bookmarked. [Certain] Only 4.1% of B2B marketers name X a best-results channel (DesignRush 2026).
**Language that works:** sharp declarative claims, one stat per post, numbered threads ("1/"), a reply-bait question at the end.
**Language that fails:** LinkedIn-style long posts, corporate tone, links in the first post.
**Structure:** 5–7 post thread · **Tracking:** `x / organic-social` · **Metric:** bookmarks, link clicks.

---

## 4. Routing matrix (ICP → channel priority)

`●●●` must · `●●` should · `●` optional · `—` skip. The model gives a one-line *why* for every `●●●`/`●●` channel and every skip, citing the ICP's **format fit**.

**ICP families:** A–D are **GTM Builders** (people who own go-to-market at a B2B company or for clients). E is **Creators**.

| Channel | A Founder | B Content Lead | C Agency | D Services | E Creator | F GTM Eng |
|---|---|---|---|---|---|---|
| LinkedIn personal/exec post | ●●● | ●●● | ●●● | ●●● | ● | ●●● |
| LinkedIn carousel/document | ● | ●●● | ●● | ●● | ● | ●●● |
| LinkedIn native video / screen demo | ● | ● | ●● | ● | ● | ●● |
| Newsletter | ● (if list) | ●●● | ●● | ●●● | ●● | ● |
| Instagram Reels/carousel | ● | ● | ●● | — | ●●● | — |
| YouTube Shorts | ●● | ●● | ●●● | ● | ●●● | ● |
| YouTube long-form | ● | ●● | ●● | ● | ●●● | ●● |
| Communities | ●●● | ●● | ● | — | ●● | ●● |
| X | ● | ● | ● | — | ●● | ●● |

## 5. Objective → emphasis

| Objective | Lead channels | Destination |
|---|---|---|
| Awareness | LinkedIn + Short video | Source asset (tracked) |
| Engagement | LinkedIn founder + Communities | Native comments; link secondary |
| Inbound leads | Newsletter + LinkedIn carousel | Landing page with form + **required free-text HDYHAU** |

## 6. Hook engine: ICP × platform (worked example = first use case)

**First use case:** the engine distributes content *about itself* (the Loopcast dashboard). The same matrix runs for any future brief.

**Rule:** a hook is generated from **three inputs at once**: (1) the ICP's core fear/goal (§2 psychographics), (2) the platform's native hook style (§3), (3) one proof point from the source asset. The engine outputs **hook + channel + reach rationale** per ICP.

| ICP | Platform | Hook (example) | Reach rationale |
|---|---|---|---|
| A Founder (GTM builder) | LinkedIn post | "I wrote 40 posts this year. 3 got us demos. Here's how I found which." | Founders read LinkedIn to benchmark peers; confession + number fits the 2-line preview. |
| A Founder | Communities (r/SaaS) | "How are you actually tracking which post brings demos? Sharing our setup." | Value-first question; communities reward method-sharing; leads show up as HDYHAU. |
| B Content Lead (GTM builder) | LinkedIn carousel | "Your benchmark report deserves more than launch day. 7 slides." | Carousels get saved and forwarded to teams; matches their fear of "one-day content". |
| B Content Lead | Newsletter | Subject: "The QBR slide content teams never have" | Inbox is their owned, highest-intent channel; the subject hits their board/CMO fear. |
| C Agency | YouTube Shorts | "Agencies: stop billing hours for repurposing." | Shorts reach agency owners studying ops; direct pain + margin language. |
| D Services | LinkedIn partner post | "Our best insight last year reached 300 people. Here's what we changed." | Partner credibility drives LinkedIn reach; calm, reflective tone suits risk-averse firms. |
| E Creator | Instagram Reel | "POV: one video → 12 posts → you know which one sold your cohort" | POV format is native; creators fear burnout and want proof of what converts. |
| E Creator | Instagram carousel | "Steal my 1→10 content system (slide 6 is the cheat code)" | "Steal this" + save-bait suits carousel behaviour; saves boost reach. |
| E Creator | YouTube long-form | Title: "How I Turn 1 Video Into 10 Posts (and Track Every Sale)" | Search intent ("how to"); long-form builds trust before a cohort/course pitch. |

**Engine output per ICP** (what the dashboard shows): `{icp, platform, hook, why_this_platform, reach_rationale, cta, tracked_link}`. The user approves, edits or rejects per row.

## 6a. USE CASE #1 campaign map: the engine promoting itself

**Order of priority:** the brief's core trio first (LinkedIn post + newsletter + short-form video script, all aimed at B2B buyers), then the amplifier and reach lanes. All links point back to the source asset page.

| Lane 0 (core trio) | Platform | Audience | Hook example | CTA |
|---|---|---|---|---|
| Buyers | LinkedIn post | ICP-B/C/Brands | "Your team made the content. Who's distributing it?" | Read how it works (tracked) |
| Buyers | Email newsletter | ICP-B/D | Subject: "1 asset → 6 tracked posts (how)" | Join the pilot (tracked) |
| Buyers | Short-form video script | ICP-B/C | "Watch one report become a week of posts, with every lead traced." | Link in description/comment |

Three lanes, one source asset (the engine's own demo/build story). **One platform can host two audiences (LinkedIn); the engine must split them into separate posts, never blend them.**

| Lane | Platform | Audience (ICP) | Core message | Hook examples | Format | CTA | UTM content id |
|---|---|---|---|---|---|---|---|
| 1. Creators | Instagram (Reels + carousel) | ICP-E | One-shot view: hooks → links → schedule → upload, all at once | "POV: hooks, links and uploads for IG + YT. One screen." · "I closed 6 tabs. This replaced them." · "Steal my 1-video → 12-post system" | 20s screen-record Reel; 7-slide carousel | Link in bio → waitlist (per-post code) | `ig-creator-*` |
| 1. Creators | YouTube (Shorts + long-form) | ICP-E | Same, framed as a tutorial | Short: "Plan a week of IG + YT in 40 seconds" · Long title: "How I Plan, Track & Upload a Week of Content in One Shot" | 40s Short; 6–8 min walkthrough | Description link (first line) | `yt-creator-*` |
| 2. GTM engineers | LinkedIn (personal, build-in-public) | ICP-F | The taste: how AI decides ICP × platform × hook × link | "I gave an AI 6 ICPs and 5 platforms. Here's how it decides who sees what." · "The prompt stack behind our distribution engine (with the routing matrix)" | Carousel of the architecture; screen-recorded demo | Comment "ENGINE" for the teardown / repo link | `li-gtmeng-*` |
| 3. Buyers | LinkedIn (company page + founder) | ICP-B, ICP-C, Brands | Distribution + proof: every post tracked to a lead source, one approval click | "Your team made the content. Who's distributing it?" · "Agencies: show clients which post brought the lead." | Text post + 1 dashboard screenshot; carousel "1 asset → 6 tracked posts" | Book pilot / join pilot (tracked) | `li-buyer-*` |

**Sequencing (pilot week):** Day 1–2 GTM-engineer teardown (seeds credibility) → Day 3 buyer post citing the teardown's engagement (real numbers only) → Day 2–5 creator Reels/Shorts daily → Day 6 YouTube long-form → Day 7 next-move recommendation from tracked data.

## 6b. GTM lessons from similar businesses, mapped to ICPs
(Full study in `company.md` §12.)

| ICP | Which competitor GTM worked on this ICP | What the engine should do |
|---|---|---|
| A Founder | HockeyStack: first customers via founder LinkedIn with <100 followers; Castmagic: founder LinkedIn-first | Default ICP-A plans to **founder-voice LinkedIn daily** + one community post/week. Hooks = personal data + lessons. |
| B Content Lead | HockeyStack Labs / Dreamdata benchmarks: data content as the lead magnet | Default ICP-B to **report → carousel + newsletter**, CTA = gated benchmark. Recommend a "data teaser" post before launch. |
| C Agency | Taplio: customer case studies (ColdIQ) as webinars; Lately: lives inside Hootsuite, where agencies work | Push **client-result case posts** and multi-brand reporting. Short video first (agencies sell video). |
| D Services | Founder/partner-led LinkedIn (same mechanism as HockeyStack, slower cadence) | Weekly partner POV post + monthly newsletter. No trends. |
| E Creator | OpusClip: freemium + UGC contests; Castmagic: affiliates, AppSumo | Hooks in **creator language** (POV, "steal this"). Recommend contest/challenge posts and affiliate CTA. |

**Engine rule:** when recommending the *next move* (Step 4), check whether the winning channel matches the ICP's proven GTM pattern above. If a non-pattern channel wins, flag it as a **new insight**, not noise.

## 7. Future expansion: sector deep dives
Planned, not in v1. Add a sector layer under each ICP (e.g., HealthTech, FinTech, DevTools, D2C enablement, EdTech) with sector-specific pains, compliance language rules, and community lists. Each sector file follows the §1 template.

## 8. Output contract (per channel)

```json
{
  "icp_id": "ICP-B",
  "platform": "linkedin",
  "why_this_channel": "ties to ICP format-fit, one sentence",
  "hook": "...",
  "body": "...",
  "cta": "...",
  "language_checks": ["hook < 12 words", "no banned phrases", "<=3 hashtags"],
  "tracked_link": "{{link:linkedin/organic-social/icpb-li-a}}",
  "proof_points_used": ["quoted from source asset only"],
  "compliance": ["no fabricated stats", "platform rules respected"],
  "status": "pending_approval"
}
```

---
**Sources:** Benchmarker × Contentful 2026 B2B SaaS Content Benchmarks; Oktopost B2B Social Stats 2026; Sprout Social LinkedIn Statistics 2026; Cognism LinkedIn Statistics; DesignRush State of LinkedIn B2B 2026; LinkedIn Founder-Led Playbook (via Search Engine Journal); NoGood Founder-Led Growth Playbook 2026; Tofu B2B Email Benchmarks 2026; Stripo 2026; Omeda H1 2026; CodingClave India SaaS Marketing 2026.
