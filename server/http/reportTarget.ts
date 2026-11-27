import type { Db } from '#server/database/client';
import { findInvite } from '#server/database/invite';
import { findInviteByToken, findListByToken } from '#server/database/lists';
import { findParticipationByTokenHash } from '#server/database/participations';
import { hashToken } from '#server/utils/crypto';
import { INVITE_CODE_SHAPE } from '#server/utils/invite';
import type { ReportKind, ReportVia } from '#server/utils/reports';

export type ReportTarget = {
  kind: ReportKind;
  targetId: string;
  label: string;
  ownerAccountId: string | null;
};

/**
 * What a link leads to, for a report: the list, or the event, its name
 * and the account that wrote it. The link is the proof that the page was
 * opened: it says nothing back about what is on it.
 * @param db - The database.
 * @param via - Which kind of link.
 * @param token - Its token or code.
 * @returns The target, or null for a link that leads nowhere.
 */
export const reportTargetOf = async (
  db: Db,
  via: ReportVia,
  token: string,
): Promise<ReportTarget | null> => {
  if (via === 'list') {
    const list = await findListByToken(db, token);
    return list
      ? {
          kind: 'list',
          targetId: list.id,
          label: list.title,
          ownerAccountId: list.accountId,
        }
      : null;
  }
  if (via === 'invitation') {
    const row = await findInviteByToken(db, await hashToken(token));
    return row
      ? {
          kind: 'list',
          targetId: row.list.id,
          label: row.list.title,
          ownerAccountId: row.by.id,
        }
      : null;
  }
  if (via === 'personal') {
    const row = await findParticipationByTokenHash(db, await hashToken(token));
    return row
      ? {
          kind: 'party',
          targetId: row.group.id,
          label: row.group.name,
          ownerAccountId: row.group.createdBy,
        }
      : null;
  }
  if (!INVITE_CODE_SHAPE.test(token)) return null;
  const row = await findInvite(db, token);
  return row
    ? {
        kind: 'party',
        targetId: row.group.id,
        label: row.group.name,
        ownerAccountId: row.group.createdBy,
      }
    : null;
};
