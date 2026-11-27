CREATE TABLE `app_cache` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL,
	`read_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `job_runs` (
	`name` text PRIMARY KEY NOT NULL,
	`ran_at` text NOT NULL,
	`ok` integer NOT NULL,
	`done` integer
);
