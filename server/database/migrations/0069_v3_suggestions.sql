ALTER TABLE `gift_claims` ADD `what_they_see` text DEFAULT 'surprise' NOT NULL;--> statement-breakpoint
ALTER TABLE `gift_giver_claims` ADD `what_they_see` text DEFAULT 'surprise' NOT NULL;--> statement-breakpoint
ALTER TABLE `gift_list_ideas` ADD `suggested_by` text;--> statement-breakpoint
ALTER TABLE `gift_list_ideas` ADD `suggestion_anonymous` integer DEFAULT false NOT NULL;--> statement-breakpoint
-- Ticket 249: every « J'offre autre chose » becomes an idea written by its
-- author on the person's part, ticked by them (anonymous when it was), at
-- its place; one with no place goes after all the others, in the order it
-- was written. The person now reads « Une surprise » for it.
INSERT INTO `gift_list_ideas` (`id`, `list_id`, `list_person_id`, `text`, `url`, `position`, `carried_from`, `stars`, `is_title`, `suggested_by`, `suggestion_anonymous`, `created_at`)
SELECT o.`id`, o.`list_id`, o.`list_person_id`, o.`text`, NULL,
  COALESCE(
    o.`position`,
    (SELECT COALESCE(MAX(p.`pos`), -1) FROM (
       SELECT `position` AS `pos` FROM `gift_list_ideas` WHERE `list_person_id` = o.`list_person_id`
       UNION ALL
       SELECT `position` AS `pos` FROM `gift_off_list` WHERE `list_person_id` = o.`list_person_id` AND `position` IS NOT NULL
     ) p)
    + (SELECT COUNT(*) FROM `gift_off_list` u
       WHERE u.`list_person_id` = o.`list_person_id` AND u.`position` IS NULL
         AND (u.`created_at` < o.`created_at` OR (u.`created_at` = o.`created_at` AND u.`id` <= o.`id`)))
  ),
  NULL, 0, 0, o.`account_id`, o.`anonymous`, o.`created_at`
FROM `gift_off_list` o;--> statement-breakpoint
INSERT INTO `gift_claims` (`id`, `list_id`, `idea_id`, `account_id`, `mode`, `anonymous`, `note`, `closed`, `created_at`, `noted_by`, `giver_name`, `what_they_see`)
SELECT lower(hex(randomblob(12))), o.`list_id`, o.`id`, o.`account_id`, 'alone', o.`anonymous`, NULL, 0, o.`created_at`, NULL, NULL, 'surprise'
FROM `gift_off_list` o;--> statement-breakpoint
DROP TABLE `gift_off_list`;
