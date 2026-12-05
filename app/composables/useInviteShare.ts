import { localizedPath } from '#shared/utils/localizedPath';
import { buildInviteMessage, invitePlace } from '#server/utils/invite';
import { usePartyQuery } from '~/composables/queries/useParty';
import {
  useEditionQuery,
  useInviteLinkMutation,
} from '~/composables/queries/useGroup';

/**
 * The invitation link of a Secret Santa as the organiser shares it (ticket
 * 116, ticket 244): the link, there from the creation until the draw, the
 * message the guests read, and what shares, copies or renews it.
 * @param slug - The party.
 * @param id - The Secret Santa.
 * @returns The link, its message, and the gestures.
 */
export const useInviteShare = (
  slug: MaybeRefOrGetter<string>,
  id: MaybeRefOrGetter<string>,
) => {
  const { t, locale } = useT();
  const toast = useMessages();
  const errorMessage = useErrorMessage();
  const party = usePartyQuery(slug);
  const edition = useEditionQuery(slug, id);
  const mutation = useInviteLinkMutation(slug, id);
  const invite = computed(() => edition.data.value?.invite);
  const preparing = computed(
    () => edition.data.value?.edition.status === 'preparing',
  );
  const code = computed(() => (preparing.value ? invite.value?.code : null));
  const url = computed(() =>
    code.value && import.meta.client
      ? `${window.location.origin}${localizedPath(`/rejoindre/${code.value}`, locale.value)}`
      : '',
  );
  const message = computed(() =>
    party.data.value && url.value
      ? buildInviteMessage(
          {
            place: invitePlace(
              party.data.value.party.name,
              edition.data.value?.santaName ?? null,
            ),
            url: url.value,
          },
          locale.value,
        )
      : '',
  );
  /** Shows an error in a toast. */
  const onError = (failure: unknown) => toast.failed(errorMessage(failure));
  /** Gives a new link; the old one stops working. */
  const renew = (onDone: () => void) =>
    mutation.mutate(undefined, { onSuccess: onDone, onError });
  /** Copies the message to share. */
  const copy = async () => {
    await navigator.clipboard.writeText(message.value);
    toast.done(t('adminEdition.invite.copied'));
  };
  /** Opens the phone's share sheet, or copies where there is none. */
  const share = () =>
    typeof navigator.share === 'function'
      ? navigator.share({ text: message.value }).catch(() => null)
      : copy();
  return {
    code,
    url,
    message,
    mutation,
    preparing,
    full: computed(() => invite.value?.room === 0),
    renew,
    copy,
    share,
  };
};
