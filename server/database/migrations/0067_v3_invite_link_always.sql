-- Ticket 244: the invitation link of a Secret Santa exists from its
-- creation and lives until the draw: nothing to open or close, no setting.
-- A Secret Santa still being prepared with no link (born before ticket 243,
-- or whose link was closed by hand) gets one: 16 hexadecimal characters,
-- like the shape of a code. Nothing else changes. `invite_until`,
-- `invite_places` and `invite_message` stay, no longer read: the code that
-- ran before reads them until it is replaced; a later migration drops them.
UPDATE `secret_santas` SET `invite_code` = lower(hex(randomblob(8))) WHERE `status` = 'preparing' AND `invite_code` IS NULL;
