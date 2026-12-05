import { ok, fail, type Result } from './result';
import { membersLeft } from './parties';
import { translate, type Locale } from '#shared/i18n';
import { randomBytes, toBase64Url } from './crypto';

// Signing up to a Secret Santa by its invitation link (ticket 116; an
// event has no link), and linking a draw opened by its personal link to an
// account. Pure, but for the random code.

/** 96 random bits: 16 URL-safe characters. */
export const INVITE_CODE_SHAPE = /^[A-Za-z0-9_-]{16}$/;

/**
 * A new invitation code.
 * @returns 16 URL-safe characters.
 */
export const generateInviteCode = (): string => toBase64Url(randomBytes(12));

/** What decides whether a Secret Santa's link still lets someone in. */
export type InviteDoor = {
  /** The Secret Santa: the link lives until its draw. */
  status: 'preparing' | 'drawn' | 'closed';
  /** Active people of the event: it takes 30 at most. */
  members: number;
  /** Already a member of the event: takes no place (secret-santa.md). */
  member: boolean;
};

/**
 * Whether someone may sign up by the link: not once drawn; a newcomer
 * needs the event not to be full (30 members), a member does not.
 * @param door - The Secret Santa, the members of the event, who signs up.
 * @returns Ok, `invite_drawn` or `invite_full`.
 */
export const canSignUp = (door: InviteDoor): Result<true> => {
  if (door.status !== 'preparing') return fail('invite_drawn');
  return door.member || membersLeft(door.members) > 0
    ? ok(true)
    : fail('invite_full');
};

/**
 * The event and, when it has several Secret Santa the same year, the one
 * of the link between brackets: « Famille Camille (Les adultes) »
 * (secret-santa.md, « Inviter par lien »).
 * @param event - The event's name.
 * @param santa - The Secret Santa's name when it must be said, else null.
 * @returns The name to show.
 */
export const invitePlace = (event: string, santa: string | null): string =>
  santa ? `${event} (${santa})` : event;

/**
 * Whether a draw opened by its personal link may be linked to an account:
 * the person has no address yet, or already this one.
 * @param personEmail - Address the organiser gave for the person.
 * @param accountEmail - Address of the logged-in account.
 * @returns Ok, or `person_has_other_email`.
 */
export const canClaim = (
  personEmail: string | null,
  accountEmail: string,
): Result<true> =>
  personEmail === null || personEmail === accountEmail
    ? ok(true)
    : fail('person_has_other_email');

/**
 * The message to share with the link, like the messages of a draw: to
 * which Secret Santa, and the link alone on its line.
 * @param invite - The event (with the Secret Santa's name when it must be
 *   said) and the link.
 * @param locale - Language of the message.
 * @returns The text, ready to copy or share.
 */
export const buildInviteMessage = (
  invite: { place: string; url: string },
  locale: Locale,
): string =>
  [
    translate(locale, 'adminEdition.invite.message.intro', {
      group: invite.place,
    }),
    translate(locale, 'adminEdition.invite.message.how'),
    '',
    invite.url,
  ].join('\n');
