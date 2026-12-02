import type { AddPlace } from '#server/database/membersPage';
import { MAX_PARTY_MEMBERS } from '#server/utils/parties';
import type { LinePart } from '#shared/utils/lines';
import { usePeopleQuery } from '~/composables/queries/useGroup';

/**
 * The places where someone may be added to an occasion (docs/spec/v3/
 * fete.md, « Les membres »): nobody is added to the occasion itself, one
 * comes in by a Secret Santa being prepared or by a list of mine shared
 * with its members. Shared by « Membres » and « Organiser ».
 * @param slug - The occasion.
 * @returns The places (none when it is full), and the words and the path of each.
 */
export const usePartyPlaces = (slug: MaybeRefOrGetter<string>) => {
  const { t } = useT();
  const { part } = useLineText();
  const people = usePeopleQuery(slug);
  const full = computed(
    () =>
      (people.data.value?.persons.filter((person) => person.active).length ??
        0) >= MAX_PARTY_MEMBERS,
  );
  const places = computed(() =>
    full.value ? [] : (people.data.value?.places ?? []),
  );
  /**
   * Where a place leads: « Choisir les participants », or my list, whose
   * bar copies the link that makes someone a member (ticket 201).
   * @param place - The Secret Santa or the list.
   * @returns The path.
   */
  const placeTo = (place: AddPlace) =>
    place.kind === 'list'
      ? `/listes/${place.id}`
      : `/admin/${toValue(slug)}/editions/${place.id}/ajouter`;
  /**
   * Its title: « Au Secret Santa » (with its name when several are being
   * prepared), « À ma liste de cadeaux ».
   * @param place - The Secret Santa or the list.
   * @returns The title.
   */
  const placeTitle = (place: AddPlace) => {
    if (place.kind === 'list') return t('adminGroup.people.toList');
    return place.name
      ? t('adminGroup.people.toSantaNamed', { name: place.name })
      : t('adminGroup.people.toSanta');
  };
  /**
   * Its line in the sheet: what it is for; with several lists, for whom
   * each is.
   * @param place - The Secret Santa or the list.
   * @returns The line.
   */
  const placeWhy = (place: AddPlace) => {
    if (place.kind === 'santa') return t('adminGroup.people.toSantaWhy');
    const lists = places.value.filter((one) => one.kind === 'list').length;
    return lists > 1 && place.forWhom
      ? part(place.forWhom as LinePart)
      : t('adminGroup.people.toListWhy');
  };
  return { people, full, places, placeTo, placeTitle, placeWhy };
};
