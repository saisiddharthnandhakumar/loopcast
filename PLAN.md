# Loopcast: Step 1 plan and design system (v2)

Sources of truth: `company.md`, `icp.md`, `engine-prompt.md`. Design rules: `design-taste-frontend` (tasteskill v2), app-screen run.
Status: **awaiting approval. No code written.**

Changes from v1:
- Stack is now Next.js + Neon.
- Labels follow your call: "Sample data".
- The engine follows `engine-prompt.md`: lanes, the core trio first, 3 hooks per post, 7-day calendar, evergreen round, self-checks.

---

## 0. What we are scoring against

None of the three files has judging criteria, so I've mapped the quest brief and the rules in `engine-prompt.md` to one feature each.

| Requirement | Where it lives |
|---|---|
| Understand the content (asset, brand, audience, objective) | **Brief**: paste/upload, objective, brand and ICPs pre-filled from the files. The understanding panel shows the core claim and 3–5 proof points quoted exactly from the source. Under 150 words → the engine stops with "need source asset". |
| Choose channels, explain why | **Channels**: audience × platform plan from `icp.md` §4 + §6a. Each pair shows `why_this_platform` and `reach_rationale`; every skipped platform gets a one-line reason. |
| Lv1 Adapt: 3+ native assets | **Assets**: the core trio first (LinkedIn post, newsletter, short video script, for buyers), then the optional lanes (GTM engineers on LinkedIn, creators on Instagram/YouTube). One post per audience, never blended. Each post has 3 hooks (A data / B contrarian / C story) and a platform-style preview. |
| Lv2 Approve and publish | Approval queue: approve / edit / regenerate / reject, pick a hook. Then the **Calendar**: 7 days, sequenced per §6a, IST plus the audience time zone, a reason on each slot. "Publish" only sets *Simulated: published*. |
| Lv3 Track | **Results**: short code + UTM per post. Real clicks via `/l/[code]`, real leads via the source page form with required HDYHAU. A "simulate events" button adds Sample data. Clicks, engagement and leads by channel. |
| Recommend the next move | `company.md` §11 rules with their numbers shown. "Too little data" below 48h or 50 clicks. The day-7+ evergreen round. A winning channel that doesn't match the ICP's proven pattern (§6b) is flagged as a "new insight". |
| Power-up: one-page calendar | Calendar screen |
| Power-up: link → lead source | Links table: code → `utm_source` → leads, with HDYHAU beside it and the dark-social gap flagged |
| Hard rules | Nothing is scheduled unless approved. Every number is checked against the source/benchmarks. Engagement is either Sample data or Manually entered, never invented. Real and sample figures are never added into one total. |

---

## 1. Screen map

```
Loopcast · Campaign: <asset title> ▾                         [Load demo] [Reset]
├─ Brief        source asset · objective · lanes on/off · brand + ICPs (read-only, from the files)
├─ Channels     audience × platform plan, with why / reach rationale / skipped
├─ Assets  4    approval queue (count = posts waiting on review)
├─ Calendar     7-day plan, approved posts only, + evergreen round (day 8+)
└─ Results      links → lead sources · dashboard · next move

/a/[slug]       the source asset page = landing_url. The article + pilot sign-up form with required free-text HDYHAU.
/l/[code]       short link: logs the click in Neon, then 302s to /a/[slug]?utm_…
```

Every tracked link points back to the source asset page (`engine-prompt.md` rule 8). That makes the demo loop real: you can click a link, sign up, and watch the lead appear against that channel.

## 2. User flow

```
Paste asset ─► Understand ─► Plan audience × platform ─► generate posts (core trio first)
     ▲                                                         │
     │                                          Approve / edit / pick hook / reject
     │                                                         ▼
 Next move ◄── Results ◄── clicks + leads ◄── Simulated publish ◄── 7-day calendar
 + evergreen   (by channel,  (/l/[code] → /a/[slug] form)          (approved only)
   round        real vs sample kept apart)
```

Gates:
- A post can't be scheduled until it's approved.
- Editing an approved post sends it back to *Needs review*.
- Publish requires a slot.
- Short codes are minted only on approval, so unapproved posts have no live link.

## 3. Stack

- **Next.js** (App Router, TypeScript, Tailwind). I'll read the version-matched docs in `node_modules/next/dist/docs/` before writing code.
- **Neon Postgres**, via `@neondatabase/serverless` + Drizzle ORM, with migrations in the repo. `DATABASE_URL` lives in `.env.local`.
- **Writes:** server actions. **Redirect + logging:** a route handler at `/l/[code]`.
- **No auth:** this is a single-workspace demo.
- **Deploy:** runs locally. A Vercel deploy is optional later.

## 4. Data model (Postgres)

```
content        id, slug, title, kind, body, is_sample, objective, use_case,
               understanding jsonb {core_claim, proof_points[], action}, created_at
plan_item      id, content_id, lane, icp_id, platform, format,
               why_this_platform, reach_rationale, selected bool
skipped        id, content_id, platform, reason
post           id, content_id, plan_item_id, lane, icp_id, platform, format,
               hooks jsonb {A,B,C}, chosen_hook, body, script_or_slides jsonb, cta,
               link_placement, hashtags text[], checks jsonb, status, version,
               reject_reason, updated_at
               status ∈ pending_approval | approved | rejected | scheduled | simulated_published
schedule_slot  id, post_id, day, at timestamptz, time_ist, audience_tz, reason,
               suggested_at, published_at
link           code (pk), post_id, destination, utm_source, utm_medium, utm_campaign,
               utm_content, url
click          id, code, ts, referrer, ua, origin ∈ real | sample
engagement     id, post_id, likes, comments, saves, shares, origin ∈ manual | sample, entered_at
lead           id, code null, ts, name, email, company, hdyhau (required),
               hdyhau_channel null, source null (= link.utm_source), origin ∈ real | sample
recommendation id, content_id, rule, channel, evidence jsonb, created_at
evergreen      id, content_id, day, platform, new_hook, format, proof_point_used
```

Totals are always computed by queries and never stored. Every metric query takes an `origin` filter, so real and sample numbers can't end up in one total.

## 5. One generation function

`lib/engine/generate.ts` exports `generate(task)` with kinds `understand | plan | posts | regenerate_post | calendar | evergreen | recommend`.

- It builds the exact `engine-prompt.md` system prompt, with `company.md`, `icp.md`, the asset and the campaign in the `{{…}}` slots.
- It returns the prompt's output-contract JSON.
- Today the provider is **mock**: deterministic output grounded in the source (proof points are real sentences from the asset, hooks use §6/§6a templates, checks really run).
- An `LLM_PROVIDER` env switch is the only change needed to plug in a real model later.
- The **self-checks** run on mock and LLM output alike:
  - hook length per platform
  - banned phrases from §6 and §3
  - hashtag count
  - every number in a post must appear in the source or the sourced benchmarks; otherwise it's flagged

---

## 6. Design direction (tasteskill, app-screen run)

**Style dealt:** `framed-sheet` (seed 1863264153). I chose it over `achromatic-ledger` and `accent-ladder` because:
- Loopcast is one working session across a builder, a queue and analytics.
- The tinted L-frame names the product and the campaign.
- The white sheet holds each step's work.

**The move:** one tinted frame holds the sidebar and the 48px top bar with no rule between them. The page sits on a white sheet inset 8px, with a 1px edge, 16px corners and no shadow. Colour budget is under 3%.

**Face:**
- **Teal `#1b6c80`** as Loopcast's hue. The files set no brand colour, so this is a choice and easy to swap. It appears in the wordmark, the one selected state and the main data series.
- **Frame tinted blue-grey from it** (≈ `#f5f8f9`).
- **IBM Plex Mono for one job:** short codes and UTM strings.

**Signature element, the "loop row":** each post is one row running *lane · platform → approved → slot → code → clicks → leads → HDYHAU*. When leads name a channel in HDYHAU that has no clicks, the row shows a **dark-social gap** (`company.md` §10). It heads the Results screen.

**Each screen's one question:**

| Screen | Question | Biggest thing |
|---|---|---|
| Brief | "What does this claim, and for whom?" | Source text beside the core claim + quoted proof points |
| Channels | "Which audience on which platform, and why?" | Lane-grouped plan, why + reach rationale per row |
| Assets | "What's waiting on my approval?" | Queue left, the selected post in its platform preview right, hooks A/B/C as a switch |
| Calendar | "What goes out when, and why then?" | 7-day grid, IST + audience time, reason under each slot |
| Results | "Which channel produced leads, and what next?" | Loop rows + next-move card with its numbers |

**Type:** IBM Plex Sans 400/500/600.
- Sizes: title 22, section 16, KPI 28 (at 400), body 14, small 12.
- Tabular figures everywhere.
- Sentence case. No tracked caps.

**Colour tokens:**

| Token | Value |
|---|---|
| ground | `#f5f8f9` |
| surface | `#fff` |
| raised | `#f4f6f8` |
| active | `#ebedee` |
| border | `#e8eaec` |
| text | `#131416` |
| muted | `#5d5f60` |
| accent / chart-1 | `#1b6c80` |
| chart-2 | `#2f70bb` |
| chart-3 | `#a86f0c` |
| positive | `#1e7b4f` |
| negative | `#c4242a` |
| warning | `#92400e` |

**Spacing:**
- One gap, 24px.
- Sheet padding 24px.
- Rows 48px, controls 32px.
- Radii: card 8, control 6, sheet 16.
- Sidebar 228px.

**Components:**
- **Buttons:** one near-black primary per screen. Secondary is a grey pill.
- **Status pills:** pale tint with dark ink of the same hue.
- **Origin badges:** neutral **"Sample data"** (seeded or simulated metrics), **"Manually entered"** (engagement you type in), **"Simulated"** (publishing). Real test clicks and leads carry no badge.
- **Platform previews:** marked `data-ui`, laid out like the platform (LinkedIn card with the "…see more" fold, email with subject + preview line, video as timed beats with `[ON-SCREEN]`/`[B-ROLL]`, carousel slide strip) in Loopcast's type. No platform logos.
- **Tables:** no zebra striping or header bands. Numbers right-aligned, missing values as a grey dash.
- **Not used:** gradients, shadows on cards, icons in tinted squares, KPI sparklines, emoji, eyebrow labels.

**Phone:**
- The frame drops away and the sheet is the screen, with a 48px top bar and a menu sheet.
- Queue and preview stack.
- The calendar becomes a day list.

**Checks each step:**
- `lint.mjs --app` and `inspect.mjs --app` at 1440 / 768 / 390.
- Look at the screenshots and fix the worst three issues.
- `web-design-guidelines` + Playwright pass in Step 6.

---

## 7. Decisions still open

1. **Neon database.** Your Neon account is connected here. Should I create a new Neon project called `loopcast` and write its connection string to `.env.local`, or will you paste a `DATABASE_URL`?
2. **Source asset.** `company.md` §1b says the real source is your demo + a 300–600 word "how it works" write-up, "required before generation". You haven't supplied it yet, so I'll write a ~450-word sample "how it works" article, labelled **Sample**, using only the sourced stats in `company.md` §2 with attribution. Swap in yours any time.
3. **utm_medium values.** `engine-prompt.md` uses format names (`reel`, `carousel`); `company.md` §10 uses a fixed list (`organic-social`, `email`, `short-video`, `community`, `founder-post`). → Keep §10's list for `utm_medium` (reel/short → `short-video`, newsletter → `email`, LinkedIn text/carousel → `organic-social`, GTM-engineer founder posts → `founder-post`) and store the format separately. OK?
4. **Label wording in the files.** `company.md` §8/§11 and `engine-prompt.md` still say "SIMULATED". → The app shows "Sample data" as you asked; I'll leave the files unchanged unless you want me to edit them.
