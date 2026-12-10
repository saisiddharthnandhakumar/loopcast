CREATE TABLE "click" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"ts" timestamp with time zone DEFAULT now() NOT NULL,
	"referrer" text,
	"ua" text,
	"origin" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"kind" text NOT NULL,
	"body" text NOT NULL,
	"is_sample" boolean DEFAULT false NOT NULL,
	"objective" text NOT NULL,
	"use_case" text NOT NULL,
	"lanes" jsonb NOT NULL,
	"primary_icp" text NOT NULL,
	"understanding" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "content_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "engagement" (
	"id" text PRIMARY KEY NOT NULL,
	"post_id" text NOT NULL,
	"likes" integer,
	"comments" integer,
	"saves" integer,
	"shares" integer,
	"origin" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "evergreen" (
	"id" text PRIMARY KEY NOT NULL,
	"content_id" text NOT NULL,
	"day" integer NOT NULL,
	"platform" text NOT NULL,
	"new_hook" text NOT NULL,
	"format" text NOT NULL,
	"proof_point_used" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lead" (
	"id" text PRIMARY KEY NOT NULL,
	"content_id" text NOT NULL,
	"code" text,
	"ts" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"company" text,
	"hdyhau" text NOT NULL,
	"hdyhau_channel" text,
	"source" text,
	"origin" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "link" (
	"code" text PRIMARY KEY NOT NULL,
	"post_id" text NOT NULL,
	"destination" text NOT NULL,
	"utm_source" text NOT NULL,
	"utm_medium" text NOT NULL,
	"utm_campaign" text NOT NULL,
	"utm_content" text NOT NULL,
	"url" text NOT NULL,
	CONSTRAINT "link_post_id_unique" UNIQUE("post_id")
);
--> statement-breakpoint
CREATE TABLE "plan_item" (
	"id" text PRIMARY KEY NOT NULL,
	"content_id" text NOT NULL,
	"position" integer NOT NULL,
	"lane" text NOT NULL,
	"icp_id" text NOT NULL,
	"platform" text NOT NULL,
	"format" text NOT NULL,
	"priority" text NOT NULL,
	"core_trio" boolean DEFAULT false NOT NULL,
	"goal" text NOT NULL,
	"why_this_platform" text NOT NULL,
	"reach_rationale" text NOT NULL,
	"selected" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "post" (
	"id" text PRIMARY KEY NOT NULL,
	"content_id" text NOT NULL,
	"plan_item_id" text NOT NULL,
	"lane" text NOT NULL,
	"icp_id" text NOT NULL,
	"platform" text NOT NULL,
	"format" text NOT NULL,
	"hooks" jsonb NOT NULL,
	"chosen_hook" text NOT NULL,
	"body" text NOT NULL,
	"script_or_slides" jsonb NOT NULL,
	"cta" text NOT NULL,
	"link_placement" text NOT NULL,
	"hashtags" jsonb NOT NULL,
	"checks" jsonb NOT NULL,
	"status" text DEFAULT 'pending_approval' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"reject_reason" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "recommendation" (
	"id" text PRIMARY KEY NOT NULL,
	"content_id" text NOT NULL,
	"rule" text NOT NULL,
	"channel" text,
	"evidence" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "schedule_slot" (
	"id" text PRIMARY KEY NOT NULL,
	"post_id" text NOT NULL,
	"day" integer NOT NULL,
	"at" timestamp with time zone NOT NULL,
	"audience_tz" text NOT NULL,
	"reason" text NOT NULL,
	"suggested_at" timestamp with time zone NOT NULL,
	"published_at" timestamp with time zone,
	CONSTRAINT "schedule_slot_post_id_unique" UNIQUE("post_id")
);
--> statement-breakpoint
CREATE TABLE "skipped" (
	"id" text PRIMARY KEY NOT NULL,
	"content_id" text NOT NULL,
	"platform" text NOT NULL,
	"reason" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "click" ADD CONSTRAINT "click_code_link_code_fk" FOREIGN KEY ("code") REFERENCES "public"."link"("code") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "engagement" ADD CONSTRAINT "engagement_post_id_post_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."post"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evergreen" ADD CONSTRAINT "evergreen_content_id_content_id_fk" FOREIGN KEY ("content_id") REFERENCES "public"."content"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead" ADD CONSTRAINT "lead_content_id_content_id_fk" FOREIGN KEY ("content_id") REFERENCES "public"."content"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead" ADD CONSTRAINT "lead_code_link_code_fk" FOREIGN KEY ("code") REFERENCES "public"."link"("code") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "link" ADD CONSTRAINT "link_post_id_post_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."post"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plan_item" ADD CONSTRAINT "plan_item_content_id_content_id_fk" FOREIGN KEY ("content_id") REFERENCES "public"."content"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "post" ADD CONSTRAINT "post_content_id_content_id_fk" FOREIGN KEY ("content_id") REFERENCES "public"."content"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "post" ADD CONSTRAINT "post_plan_item_id_plan_item_id_fk" FOREIGN KEY ("plan_item_id") REFERENCES "public"."plan_item"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recommendation" ADD CONSTRAINT "recommendation_content_id_content_id_fk" FOREIGN KEY ("content_id") REFERENCES "public"."content"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "schedule_slot" ADD CONSTRAINT "schedule_slot_post_id_post_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."post"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "skipped" ADD CONSTRAINT "skipped_content_id_content_id_fk" FOREIGN KEY ("content_id") REFERENCES "public"."content"("id") ON DELETE cascade ON UPDATE no action;