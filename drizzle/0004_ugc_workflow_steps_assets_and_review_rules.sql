ALTER TABLE `projects` ADD COLUMN `research_product` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `projects` ADD COLUMN `research_audience` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `projects` ADD COLUMN `research_pain` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `projects` ADD COLUMN `research_alternative` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `projects` ADD COLUMN `script_approved` integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE `projects` ADD COLUMN `master_prompt` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `projects` ADD COLUMN `master_status` text DEFAULT '未开始' NOT NULL;
--> statement-breakpoint
ALTER TABLE `shots` ADD COLUMN `first_frame_prompt` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `shots` ADD COLUMN `first_frame_status` text DEFAULT '未做' NOT NULL;
--> statement-breakpoint
ALTER TABLE `shots` ADD COLUMN `review_verdict` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `shots` ADD COLUMN `review_note` text DEFAULT '' NOT NULL;
--> statement-breakpoint
CREATE TABLE `project_assets` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`project_id` integer NOT NULL,
	`shot_id` integer,
	`kind` text NOT NULL,
	`blob_key` text NOT NULL,
	`selected` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `review_rules` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`project_id` integer NOT NULL,
	`step` text NOT NULL,
	`rule_text` text NOT NULL,
	`source_label` text DEFAULT '' NOT NULL,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `review_progress` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`project_id` integer NOT NULL,
	`step` text NOT NULL,
	`clean_streak` integer DEFAULT 0 NOT NULL,
	`delegated` integer DEFAULT 0 NOT NULL,
	`updated_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL
);
