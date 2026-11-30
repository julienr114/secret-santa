import type { MaybeRefOrGetter } from 'vue';
import { api, useApiMutation, useApiQuery } from '~/composables/queries/useApi';
import { keys } from '~/composables/queries/keys';
import type { CallWhat } from '#server/utils/assistant';

// « Mes IA » (ticket 133, CompteAssistants, AssistantAutoriser).

export type PluggedAssistant = {
  id: string;
  name: string;
  canWrite: boolean;
  canClaim: boolean;
  canOrganize: boolean;
  createdAt: string;
  lastUsedAt: string | null;
};

export type AssistantCall = {
  id: string;
  assistantId: string;
  tool: string;
  code: string;
  at: string;
  what: CallWhat;
};

export type AssistantsDoc = {
  /** What to give an assistant: the address of the endpoint. */
  address: string;
  assistants: PluggedAssistant[];
  calls: AssistantCall[];
};

/** The assistants plugged to my account, and what they did. */
export const useAssistantsQuery = (enabled: MaybeRefOrGetter<boolean> = true) =>
  useApiQuery<AssistantsDoc>(
    () => keys.assistants(),
    () => '/api/assistants',
    enabled,
  );

/** « Autoriser »: plugs one, and gives its token, once. */
export const usePlugAssistantMutation = () =>
  useApiMutation<
    { id: string; token: string },
    { name: string; write: boolean; claim: boolean; organize: boolean }
  >(
    (body) => api('/api/assistants', { method: 'POST', body }),
    () => [keys.assistants()],
  );

/** « Débrancher »: its token stops working at once. */
export const useUnplugAssistantMutation = () =>
  useApiMutation<{ ok: true }, string>(
    (id) => api(`/api/assistants/${id}`, { method: 'DELETE' }),
    () => [keys.assistants()],
  );

/** What an AI asks, read before the person decides. */
export type AuthorizeRequest = {
  /** What it calls itself; empty when it said nothing. */
  name: string;
  /** Where the person goes back to: a host, or the scheme of an app. */
  place: string;
};

/**
 * The request an AI made, by its identifier in the address.
 * @param demande - The identifier.
 * @returns The query.
 */
export const useAuthorizeRequestQuery = (demande: MaybeRefOrGetter<string>) =>
  useApiQuery<AuthorizeRequest>(
    () => keys.assistantRequest(toValue(demande)),
    () =>
      `/api/assistants/authorize?demande=${encodeURIComponent(toValue(demande))}`,
    () => toValue(demande) !== '',
  );

/** « Autoriser » or « Refuser »: where to send the AI back to. */
export const useAnswerAuthorizeMutation = () =>
  useApiMutation<
    { redirectTo: string },
    {
      demande: string;
      decision: 'allow' | 'deny';
      write: boolean;
      claim: boolean;
      organize: boolean;
    }
  >(
    (body) => api('/api/assistants/authorize', { method: 'POST', body }),
    () => [keys.assistants()],
  );
