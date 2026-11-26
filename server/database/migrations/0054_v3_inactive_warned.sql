-- Ticket 131: the day an account was told it would be deleted after three
-- years without a visit.
ALTER TABLE `accounts` ADD `inactive_warned_at` text;
