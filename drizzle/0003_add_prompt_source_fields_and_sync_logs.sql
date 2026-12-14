ALTER TABLE `library_prompts` ADD COLUMN `author_url` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `library_prompts` ADD COLUMN `video_url` text;
--> statement-breakpoint
ALTER TABLE `library_prompts` ADD COLUMN `poster_url` text;
--> statement-breakpoint
CREATE TABLE `sync_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`synced_at` integer NOT NULL,
	`total` integer DEFAULT 0 NOT NULL,
	`added` integer DEFAULT 0 NOT NULL,
	`succeeded` integer DEFAULT 0 NOT NULL,
	`skipped` integer DEFAULT 0 NOT NULL,
	`note` text DEFAULT '' NOT NULL
);
