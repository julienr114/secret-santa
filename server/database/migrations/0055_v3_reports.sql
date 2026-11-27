CREATE TABLE `content_reports` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`target_id` text NOT NULL,
	`label` text NOT NULL,
	`owner_account_id` text,
	`reason` text NOT NULL,
	`message` text DEFAULT '' NOT NULL,
	`reply_email` text,
	`locale` text DEFAULT 'fr' NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`decision_reason` text,
	`decided_at` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `content_reports_status_idx` ON `content_reports` (`status`,`created_at`);--> statement-breakpoint
CREATE INDEX `content_reports_target_idx` ON `content_reports` (`kind`,`target_id`);--> statement-breakpoint
CREATE TABLE `moderation_log` (
	`id` text PRIMARY KEY NOT NULL,
	`report_id` text NOT NULL,
	`action` text NOT NULL,
	`detail` text DEFAULT '' NOT NULL,
	`by_account_id` text,
	`at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `moderation_log_at_idx` ON `moderation_log` (`at`);--> statement-breakpoint
ALTER TABLE `gift_lists` ADD `public_stopped_at` text;--> statement-breakpoint
ALTER TABLE `gift_lists` ADD `public_stopped_reason` text;--> statement-breakpoint
ALTER TABLE `gift_lists` ADD `public_stopped_rule` text;