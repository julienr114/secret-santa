ALTER TABLE `gift_list_ideas` ADD `suggestion_sees` text DEFAULT 'surprise' NOT NULL;--> statement-breakpoint
-- Ticket 252: what those who hold the list read of a suggestion is its
-- author's choice, from the start. Every suggestion is « Une surprise »
-- (the default); the one its author ticked keeps what they chose on that
-- tick. The choices of those who offer it go on counting, the most
-- discreet winning.
UPDATE `gift_list_ideas` SET `suggestion_sees` = COALESCE(
  (SELECT c.`what_they_see` FROM `gift_claims` c
     WHERE c.`idea_id` = `gift_list_ideas`.`id` AND c.`account_id` = `gift_list_ideas`.`suggested_by`
     LIMIT 1),
  'surprise')
WHERE `suggested_by` IS NOT NULL;
