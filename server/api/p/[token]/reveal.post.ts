import { eq, sql } from 'drizzle-orm';
import { participations } from '#server/database/schema';
import { recordEvent } from '#server/database/audit';
import { tellOrganisers } from '#server/database/newsEvents';
import { markSeenByEmail } from '#server/database/news';
import { requirePersonalLink } from '#server/http/personal';
import { readResult } from '#server/http/result';
import { nowIso } from '#server/http/context';
import { viewCounts } from '#server/database/notify';
import { isEveryoneViewed } from '#server/utils/notifications';
import { unwrap } from '#server/http/errors';
import { canReveal } from '#server/utils/personal';

// The "Découvrir" button (README 4.3): the result is read for display here
// and on the page of what they like (`readResult`). Every call here is
// counted; the first one is journaled.
export default defineEventHandler(async (event) => {
  const context = await requirePersonalLink(event, { afterTheYear: true });
  const { db, participation, edition, person, group, rules } = context;
  unwrap(canReveal(edition.status));
  const result = await readResult(event, context);
  const now = nowIso();
  const [updated] = await db
    .update(participations)
    .set({
      viewCount: sql`${participations.viewCount} + 1`,
      firstViewedAt: sql`coalesce(${participations.firstViewedAt}, ${now})`,
      lastViewedAt: now,
    })
    .where(eq(participations.id, participation.id))
    .returning({ viewCount: participations.viewCount });
  const viewCount = updated?.viewCount ?? participation.viewCount + 1;
  // « Ton enveloppe t'attend » is seen, here and on the home (ticket 120).
  await markSeenByEmail(db, person.email, 'santa', edition.id, now, [
    'envelope',
  ]);
  // Only the first consultation goes to the public journal. Later ones are
  // still counted for the organiser, but journaling them would let the
  // group match "Léa updated her list" with "Tom viewed his result" and
  // guess who gives to whom.
  if (viewCount === 1) {
    // The last one to look completes the edition: the organisers are told,
    // in the app always (ticket 120), by email as each chose (ticket 121).
    const everyone = isEveryoneViewed(await viewCounts(db, edition.id));
    if (everyone) {
      // By email as each organiser chose (ticket 121), if the Secret
      // Santa wants it.
      await tellOrganisers(
        db,
        {
          partyId: group.id,
          kind: 'all_viewed',
          targetId: edition.id,
          mailable: rules.notifyAllViewed,
        },
        now,
      );
    }
    await recordEvent(db, {
      type: 'result_viewed',
      groupId: group.id,
      editionId: edition.id,
      personId: person.id,
      actor: 'participant',
    });
  }

  return { ...result, viewCount };
});
