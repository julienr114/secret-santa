import { recordVisit } from '#server/database/claims';
import { budgetOfParticipation } from '#server/database/anonymous';
import { findListByToken } from '#server/database/lists';
import { myFollowState } from '#server/database/follows';
import { useDb } from '#server/database/client';
import { optionalAccount } from '#server/http/auth';
import { openMode } from '#server/http/anonymous';
import {
  drawLinkOf,
  listOfLink,
  openedFromDraw,
  vouchedParticipation,
} from '#server/http/listLink';
import {
  roleOnList,
  settleArrivals,
  visitorDocument,
} from '#server/http/lists';

// A list by its link (README 22.19, maquette ListeVisiteur): readable
// without an account. Opened while logged in, it joins the « Listes » tab
// of the account.
export default defineEventHandler(async (event) => {
  const user = await optionalAccount(event);
  // The super-admin reads any list by its link, to see it as its members do
  // (ticket 202, « Voir la liste de cadeaux telle que ses membres la
  // voient »): read only, without becoming a member of its event, without a
  // visit written.
  const watching = user?.role === 'super_admin';
  const { db, list, admin, only } = await listOfLink(event)
    .then((opened) => ({ ...opened, admin: false }))
    .catch(async (error) => {
      const found = watching
        ? await findListByToken(
            useDb(event),
            getRouterParam(event, 'token') ?? '',
          )
        : null;
      if (!found) throw error;
      return { db: useDb(event), list: found, admin: true, only: null };
    });
  /**
   * « Mode anonyme » (lot 27 ter): the setting of whoever is logged in
   * and does not hold the list; nothing without a session.
   */
  const fromDraw = await openedFromDraw(event, only);
  const modeOf = async (accountId: string) => {
    // Someone whose address a holder gave becomes that person by coming.
    await settleArrivals(db, accountId);
    const { role } = await roleOnList(db, list, accountId);
    if (role === 'holder') return { mode: null, since: null, follow: null };
    const since = await recordVisit(db, list.id, accountId);
    return {
      mode: await openMode(event, db, list, accountId, fromDraw),
      since,
      // What I follow on it (ticket 122).
      follow: await myFollowState(db, accountId, list.id),
    };
  };
  // Without an account, reading the part of the one I drew: the mode is
  // on, and the bar says it; it counts once I log in (ticket 215).
  const { mode, since, follow } =
    user && !admin
      ? await modeOf(user.accountId)
      : {
          mode:
            only !== null
              ? { anonymous: true, notice: false, warn: true }
              : null,
          since: null,
          follow: null,
        };
  // « Budget : 30 € » under the one I give to: of the Secret Santa the link
  // of my result belongs to (ticket 218).
  const participationId = await vouchedParticipation(event);
  const budget = participationId
    ? await budgetOfParticipation(db, participationId)
    : null;
  return {
    ...(await visitorDocument(db, list, user?.accountId ?? null, only, budget)),
    mode,
    // The page of my Secret Santa this opens from (tickets 218, 224).
    draw: participationId ? await drawLinkOf(event, db, participationId) : null,
    // The visit before this one: what came since has a dot (ticket 120).
    since,
    follow,
  };
});
