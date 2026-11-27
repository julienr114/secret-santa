CREATE TABLE `assistant_calls` (
	`id` text PRIMARY KEY NOT NULL,
	`assistant_id` text NOT NULL,
	`account_id` text NOT NULL,
	`tool` text NOT NULL,
	`kind` text NOT NULL,
	`code` text NOT NULL,
	`what` text NOT NULL,
	`at` text NOT NULL,
	FOREIGN KEY (`assistant_id`) REFERENCES `assistants`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `assistant_calls_assistant_idx` ON `assistant_calls` (`assistant_id`,`at`);--> statement-breakpoint
CREATE INDEX `assistant_calls_account_idx` ON `assistant_calls` (`account_id`,`at`);--> statement-breakpoint
CREATE TABLE `assistants` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`name` text NOT NULL,
	`token_hash` text NOT NULL,
	`can_write` integer NOT NULL,
	`can_claim` integer NOT NULL,
	`created_at` text NOT NULL,
	`last_used_at` text,
	`revoked_at` text,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `assistants_token_idx` ON `assistants` (`token_hash`);--> statement-breakpoint
CREATE INDEX `assistants_account_idx` ON `assistants` (`account_id`);