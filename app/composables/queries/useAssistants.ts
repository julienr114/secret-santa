import { api, useApiMutation, useApiQuery } from '~/composables/queries/useApi';
import { keys } from '~/composables/queries/keys';
import type { CallWhat } from '#server/utils/assistant';

// « Mes assistants » (ticket 133, CompteAssistants, AssistantAutoriser).

export type PluggedAssistant = {
  id: string;
  name: string;
  canWrite: boolean;
  canClaim: boolean;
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
export const useAssistantsQuery = () =>
  useApiQuery<AssistantsDoc>(
    () => keys.assistants(),
    () => '/api/assistants',
  );

/** « Autoriser »: plugs one, and gives its token, once. */
export const usePlugAssistantMutation = () =>
  useApiMutation<
    { id: string; token: string },
    { name: string; write: boolean; claim: boolean }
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
