import { ok, fail, type Result } from './result';
import { membersLeft } from './parties';
import { formatEventDate } from './rules';
import { translate, type Locale } from '#shared/i18n';
import { randomBytes, toBase64Url } from './crypto';
import { stripLocale } from '#shared/utils/localizedPath';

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
  /** Last day the link works (ISO day), or null for no limit. */
  until: string | null;
  /** How many newcomers may still come in by the link. */
  places: number;
  /** Already a member of the event: takes no place (secret-santa.md). */
  member: boolean;
};

/**
 * Whether someone may sign up by the link on `today`: not once drawn, not
 * after its last day; a newcomer needs a place, a member does not.
 * @param door - The Secret Santa, the deadline, the places, who signs up.
 * @param today - ISO day.
 * @returns Ok, `invite_drawn`, `invite_expired` or `invite_full`.
 */
export const canSignUp = (door: InviteDoor, today: string): Result<true> => {
  if (door.status !== 'preparing') return fail('invite_drawn');
  if (door.until && today > door.until) return fail('invite_expired');
  return door.member || door.places > 0 ? ok(true) : fail('invite_full');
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
 * How many places a new link offers by default: what the event can still
 * take before its 30 members.
 * @param activePeople - Active people in the party.
 * @returns The places left, never below zero.
 */
export const defaultInvitePlaces = (activePeople: number): number =>
  membersLeft(activePeople);

/**
 * The places a link really offers: never more than what is left before
 * 30 members, so a full party pauses its link by itself, and a member who
 * leaves opens it again (docs/spec/v3/fete.md, « 30 membres au plus »).
 * @param places - The places the organiser gave the link.
 * @param activePeople - Active people in the party.
 * @returns The places one may still take by the link.
 */
export const linkPlaces = (
  places: number | null,
  activePeople: number,
): number => Math.min(places ?? 0, membersLeft(activePeople));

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
 * Where a login may lead back to: an invitation, a personal page, or a
 * gift list, maybe with the idea to tick once back (README 22.19), or the
 * page `/ia` (ticket 188), or one of the two things the presentation page
 * leads to once the account exists (ticket 196): the first step of a
 * Secret Santa (« Pour quelle occasion ? ») or the creation of a list. Those
 * two exactly, and nothing else of the app.
 */
const NEXT_SHAPE =
  /^(\/(rejoindre|p|l)\/[A-Za-z0-9_-]{16,43}(\?cocher=[A-Za-z0-9_-]{16,43})?|\/ia|\/e\/nouvelle\?pour=secret-santa|\/listes\/nouvelle)$/;

/**
 * The page to go back to after logging in, if it is one of ours.
 * @param next - The path asked for, from a query string.
 * @returns The path, or null when it is missing or not allowed.
 */
export const safeNext = (next: unknown): string | null =>
  // The language of the page is in its address (ticket 189): `/de/ia` is
  // as good as `/ia`.
  typeof next === 'string' && NEXT_SHAPE.test(stripLocale(next).path)
    ? next
    : null;

/** Longest message an organiser may write on the invitation page. */
export const INVITE_MESSAGE_MAX = 500;

/**
 * The message to share with the link, like the messages of a draw: to
 * which Secret Santa, until when, and the link alone on its line.
 * @param invite - The event (with the Secret Santa's name when it must be
 *   said), link, last day (optional).
 * @param locale - Language of the message.
 * @returns The text, ready to copy or share.
 */
export const buildInviteMessage = (
  invite: { place: string; url: string; until: string | null },
  locale: Locale,
): string =>
  [
    translate(locale, 'adminEdition.invite.message.intro', {
      group: invite.place,
    }),
    translate(locale, 'adminEdition.invite.message.how'),
    ...(invite.until
      ? [
          translate(locale, 'adminEdition.invite.message.until', {
            date: formatEventDate(invite.until, locale),
          }),
        ]
      : []),
    '',
    invite.url,
  ].join('\n');
