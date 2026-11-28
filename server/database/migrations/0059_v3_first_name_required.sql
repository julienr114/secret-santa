-- Ticket 180: an account is born with its first name. `accounts.first_name`
-- becomes NOT NULL (the table is rebuilt: SQLite cannot change a column),
-- and the links and codes asked by an address with no account yet get their
-- own tables. THE COPY FAILS ON PURPOSE if an account still has no first
-- name: count them first (`SELECT COUNT(*) FROM accounts WHERE first_name IS
-- NULL OR TRIM(first_name) = ''` must give 0). Foreign keys are deferred,
-- not switched off (D1, as in 0034).
PRAGMA defer_foreign_keys = on;--> statement-breakpoint
-- The super-admin that 0007 puts in every new database has no first name:
-- it gets one here (nothing in production, where Julien named it). Any
-- other account without one stops the copy below, on purpose.
UPDATE `accounts` SET `first_name` = 'Admin' WHERE `id` = 'acc_default_super_admin' AND (`first_name` IS NULL OR TRIM(`first_name`) = '');--> statement-breakpoint
CREATE TABLE `signup_codes` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`first_name` text,
	`language` text DEFAULT 'fr' NOT NULL,
	`code_print` text NOT NULL,
	`created_at` text NOT NULL,
	`expires_at` text NOT NULL,
	`used_at` text,
	`attempts` integer DEFAULT 0 NOT NULL,
	`ip_hash` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `signup_codes_email_idx` ON `signup_codes` (`email`,`created_at`);--> statement-breakpoint
CREATE INDEX `signup_codes_ip_idx` ON `signup_codes` (`ip_hash`,`created_at`);--> statement-breakpoint
CREATE TABLE `signup_links` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`first_name` text,
	`language` text DEFAULT 'fr' NOT NULL,
	`token_hash` text NOT NULL,
	`created_at` text NOT NULL,
	`expires_at` text NOT NULL,
	`used_at` text,
	`ip_hash` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `signup_links_token_hash_unique` ON `signup_links` (`token_hash`);--> statement-breakpoint
CREATE INDEX `signup_links_email_idx` ON `signup_links` (`email`,`created_at`);--> statement-breakpoint
CREATE INDEX `signup_links_ip_idx` ON `signup_links` (`ip_hash`,`created_at`);--> statement-breakpoint
-- The table is made again under its own name, after the old one is dropped
-- (as in 0034): inserting its rows settles the deferred foreign keys of the
-- rows that hang from it.
CREATE TABLE `__v3_accounts` AS SELECT * FROM `accounts`;--> statement-breakpoint
DROP TABLE `accounts`;--> statement-breakpoint
CREATE TABLE `accounts` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`first_name` text NOT NULL,
	`last_name` text,
	`avatar_emoji` text,
	`avatar_color` text,
	`is_super_admin` integer DEFAULT false NOT NULL,
	`secret_santa_limit` integer DEFAULT 3 NOT NULL,
	`language` text DEFAULT 'fr' NOT NULL,
	`created_at` text NOT NULL,
	`last_login_at` text,
	`disabled_at` text,
	`list_tour_seen` integer DEFAULT false NOT NULL,
	`first_line_note_seen` integer DEFAULT false NOT NULL,
	`email_news` text DEFAULT 'summary' NOT NULL,
	`summary_sent_on` text,
	`inactive_warned_at` text
);--> statement-breakpoint
INSERT INTO `accounts`("id", "email", "first_name", "last_name", "avatar_emoji", "avatar_color", "is_super_admin", "secret_santa_limit", "language", "created_at", "last_login_at", "disabled_at", "list_tour_seen", "first_line_note_seen", "email_news", "summary_sent_on", "inactive_warned_at") SELECT "id", "email", "first_name", "last_name", "avatar_emoji", "avatar_color", "is_super_admin", "secret_santa_limit", "language", "created_at", "last_login_at", "disabled_at", "list_tour_seen", "first_line_note_seen", "email_news", "summary_sent_on", "inactive_warned_at" FROM `__v3_accounts`;--> statement-breakpoint
DROP TABLE `__v3_accounts`;--> statement-breakpoint
CREATE UNIQUE INDEX `accounts_email_unique` ON `accounts` (`email`);