import {
  addPersonToList,
  createMember,
  findMember,
  givePartTo,
  peopleOfLists,
} from '#server/database/lists';
import { countFamily, countPeople } from '#server/database/caps';
import { tellPersonAdded } from '#server/database/newsEvents';
import { nowIso } from '#server/http/context';
import { requireRoom } from '#server/http/caps';
import { notFound } from '#server/http/errors';
import { requireHeldList } from '#server/http/lists';
import { alreadyOnList } from '#shared/utils/samePerson';
import { validatedBody } from '#server/http/validate';
import { addPersonSchema } from '#server/utils/listSchemas';
import { addPersonRefusal, isSingleList } from '#server/utils/lists';

// « Ajouter quelqu'un » (README 22.19): a person of my family, with their
// ideas nobody gave on their last list, or someone new, who joins my
// family. On a list without people (lot 27 bis), the first person added
// takes the ideas already written: the list is then by person. Not once
// it is shared.
export default defineEventHandler(async (event) => {
  const { db, user, list } = await requireHeldList(event);
  const body = await validatedBody(event, addPersonSchema);
  await requireRoom('people', countPeople(db, list.id));
  const people = (await peopleOfLists(db, [list.id])).get(list.id) ?? [];
  const refusal = addPersonRefusal({ sharedAt: list.sharedAt, people });
  if (refusal) throw createError({ statusCode: 409, statusMessage: refusal });
  if ('newMember' in body) {
    await requireRoom('family', countFamily(db, user.accountId));
  }
  const row =
    'memberId' in body
      ? await findMember(db, user.accountId, body.memberId)
      : null;
  if ('memberId' in body && !row) throw notFound();
  // A person linked to an account is that account: it is not twice on the
  // list, whoever's family it comes from (ticket 203).
  if (
    row &&
    alreadyOnList(people, row.isSelf ? row.accountId : row.linkedAccountId)
  ) {
    throw createError({ statusCode: 409, statusMessage: 'already_on_list' });
  }
  const memberId = row
    ? row.id
    : 'newMember' in body
      ? await createMember(db, user.accountId, body.newMember)
      : null;
  if (!memberId) throw notFound();
  const hidden = isSingleList(people) ? people[0] : undefined;
  if (hidden) {
    await givePartTo(db, hidden.id, memberId);
    await tellPersonAdded(
      db,
      { listId: list.id, listPersonId: hidden.id, by: user.accountId },
      nowIso(),
    );
    setResponseStatus(event, 201);
    return { id: hidden.id, memberId };
  }
  try {
    const id = await addPersonToList(db, list, memberId);
    // Those who follow the whole list are told (ticket 122).
    await tellPersonAdded(
      db,
      { listId: list.id, listPersonId: id, by: user.accountId },
      nowIso(),
    );
    setResponseStatus(event, 201);
    return { id, memberId };
  } catch {
    // Already on the list: a second tap.
    throw createError({ statusCode: 409, statusMessage: 'conflict' });
  }
});
