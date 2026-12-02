ALTER TABLE `news` ADD `emailed_count` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `news` ADD `pending_since` text;