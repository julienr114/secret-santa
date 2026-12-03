-- Ticket 219 (Q-096, B): leaving an event wipes the address of the person,
-- but the draw keeps, without it, the account they were: the right of the
-- draw (ticket 215) still finds the one they were given to. Written when
-- someone leaves, wiped by the morning task once the Secret Santa is over.
-- Nothing to fill in: someone who already left has no address left to
-- derive it from, and the others are linked the day they leave.
ALTER TABLE `persons` ADD `draw_account_id` text;