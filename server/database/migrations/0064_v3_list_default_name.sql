-- Ticket 221: the name of a list follows its people until someone writes it
-- by hand. A name already different from the one of its occasion was
-- written by hand (or is the one of a list made from a Secret Santa): it
-- stays. The others, still named like their occasion, take the first names
-- of their people the first time their holder opens them or changes who is
-- on them.
ALTER TABLE `gift_lists` ADD `title_edited` integer DEFAULT false NOT NULL;--> statement-breakpoint
UPDATE `gift_lists` SET `title_edited` = 1
WHERE `title` <> ''
  AND (
    `party_id` IS NULL
    OR `party_id` = `id`
    OR `title` <> COALESCE((SELECT `name` FROM `parties` WHERE `parties`.`id` = `gift_lists`.`party_id`), '')
  );
