import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
const createdAt = () =>
  timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export type Objective = "awareness" | "engagement" | "leads";
export type UseCase = "use-case-1-self-promotion" | "custom";
export type Lane = "buyers" | "gtm-engineers" | "creators" | "other";
export type PostStatus =
  | "pending_approval"
  | "approved"
  | "rejected"
  | "scheduled"
  | "simulated_published";
export type Origin = "real" | "sample" | "manual";

export interface Understanding {
  core_claim: string;
  proof_points: string[];
  action: string;
  who_it_helps: string;
  word_count: number;
}

/** The one source asset a campaign distributes. */
export const content = pgTable("content", {
  id: id(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  kind: text("kind").$type<"article" | "transcript" | "report" | "post">().notNull(),
  body: text("body").notNull(),
  isSample: boolean("is_sample").notNull().default(false),
  objective: text("objective").$type<Objective>().notNull(),
  useCase: text("use_case").$type<UseCase>().notNull(),
  lanes: jsonb("lanes").$type<Lane[]>().notNull(),
  primaryIcp: text("primary_icp").notNull(),
  understanding: jsonb("understanding").$type<Understanding>(),
  createdAt: createdAt(),
});

/** One audience × platform pairing chosen for a campaign. */
export const planItem = pgTable("plan_item", {
  id: id(),
  contentId: text("content_id")
    .notNull()
    .references(() => content.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  lane: text("lane").$type<Lane>().notNull(),
  icpId: text("icp_id").notNull(),
  platform: text("platform").notNull(),
  format: text("format").notNull(),
  channelKey: text("channel_key").notNull(),
  priority: text("priority").$type<"must" | "should" | "optional">().notNull(),
  coreTrio: boolean("core_trio").notNull().default(false),
  goal: text("goal").notNull(),
  whyThisPlatform: text("why_this_platform").notNull(),
  reachRationale: text("reach_rationale").notNull(),
  selected: boolean("selected").notNull().default(true),
});

export const skipped = pgTable("skipped", {
  id: id(),
  contentId: text("content_id")
    .notNull()
    .references(() => content.id, { onDelete: "cascade" }),
  platform: text("platform").notNull(),
  reason: text("reason").notNull(),
});

/** A channel-native derivative of the source asset. */
export const post = pgTable("post", {
  id: id(),
  contentId: text("content_id")
    .notNull()
    .references(() => content.id, { onDelete: "cascade" }),
  planItemId: text("plan_item_id")
    .notNull()
    .references(() => planItem.id, { onDelete: "cascade" }),
  lane: text("lane").$type<Lane>().notNull(),
  icpId: text("icp_id").notNull(),
  platform: text("platform").notNull(),
  format: text("format").notNull(),
  hooks: jsonb("hooks").$type<{ A: string; B: string; C: string }>().notNull(),
  chosenHook: text("chosen_hook").$type<"A" | "B" | "C">().notNull(),
  body: text("body").notNull(),
  scriptOrSlides: jsonb("script_or_slides").$type<string[]>().notNull(),
  cta: text("cta").notNull(),
  linkPlacement: text("link_placement").notNull(),
  hashtags: jsonb("hashtags").$type<string[]>().notNull(),
  checks: jsonb("checks").$type<Record<string, unknown>>().notNull(),
  status: text("status").$type<PostStatus>().notNull().default("pending_approval"),
  version: integer("version").notNull().default(1),
  rejectReason: text("reject_reason"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const scheduleSlot = pgTable("schedule_slot", {
  id: id(),
  postId: text("post_id")
    .notNull()
    .unique()
    .references(() => post.id, { onDelete: "cascade" }),
  day: integer("day").notNull(),
  at: timestamp("at", { withTimezone: true }).notNull(),
  audienceTz: text("audience_tz").notNull(),
  reason: text("reason").notNull(),
  suggestedAt: timestamp("suggested_at", { withTimezone: true }).notNull(),
  publishedAt: timestamp("published_at", { withTimezone: true }),
});

export const link = pgTable("link", {
  code: text("code").primaryKey(),
  postId: text("post_id")
    .notNull()
    .unique()
    .references(() => post.id, { onDelete: "cascade" }),
  destination: text("destination").notNull(),
  utmSource: text("utm_source").notNull(),
  utmMedium: text("utm_medium").notNull(),
  utmCampaign: text("utm_campaign").notNull(),
  utmContent: text("utm_content").notNull(),
  url: text("url").notNull(),
});

export const click = pgTable("click", {
  id: id(),
  code: text("code")
    .notNull()
    .references(() => link.code, { onDelete: "cascade" }),
  ts: timestamp("ts", { withTimezone: true }).notNull().defaultNow(),
  referrer: text("referrer"),
  ua: text("ua"),
  origin: text("origin").$type<Origin>().notNull(),
});

export const engagement = pgTable("engagement", {
  id: id(),
  postId: text("post_id")
    .notNull()
    .references(() => post.id, { onDelete: "cascade" }),
  likes: integer("likes"),
  comments: integer("comments"),
  saves: integer("saves"),
  shares: integer("shares"),
  origin: text("origin").$type<Origin>().notNull(),
  enteredAt: createdAt(),
});

export const lead = pgTable("lead", {
  id: id(),
  contentId: text("content_id")
    .notNull()
    .references(() => content.id, { onDelete: "cascade" }),
  code: text("code").references(() => link.code, { onDelete: "set null" }),
  ts: timestamp("ts", { withTimezone: true }).notNull().defaultNow(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  company: text("company"),
  hdyhau: text("hdyhau").notNull(),
  hdyhauChannel: text("hdyhau_channel"),
  source: text("source"),
  origin: text("origin").$type<Origin>().notNull(),
});

export const recommendation = pgTable("recommendation", {
  id: id(),
  contentId: text("content_id")
    .notNull()
    .references(() => content.id, { onDelete: "cascade" }),
  rule: text("rule").notNull(),
  channel: text("channel"),
  evidence: jsonb("evidence").$type<Record<string, unknown>>().notNull(),
  createdAt: createdAt(),
});

export const evergreen = pgTable("evergreen", {
  id: id(),
  contentId: text("content_id")
    .notNull()
    .references(() => content.id, { onDelete: "cascade" }),
  day: integer("day").notNull(),
  platform: text("platform").notNull(),
  newHook: text("new_hook").notNull(),
  format: text("format").notNull(),
  proofPointUsed: text("proof_point_used").notNull(),
});
