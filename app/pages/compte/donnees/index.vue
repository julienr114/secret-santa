<script setup lang="ts">
import { api } from '~/composables/queries/useApi';

// « Mes données » (ticket 131, CompteDonnees, README 22.26), from « Mon
// compte »: what the application knows (the public page, once its contact
// address exists), the file to download, the emails, and « Supprimer mon
// compte ». « Une question ? Écris à Julien » and the CNIL only show with
// the contact address in the configuration.
definePageMeta({ middleware: 'admin', layout: 'admin' });
const { t } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
useHead({ title: () => `${t('data.title')} — ${t('common.appName')}` });
const screen = computed(() => ({ back: '/compte' }));
const contact = useContact();
const contactText = computed(() =>
  around(t('data.contact', { link: '\u0000' })),
);
const cnilText = computed(() => around(t('data.cnil', { link: '\u0000' })));

const downloading = ref(false);
/** Saves the file the server builds, as it comes. */
const onDownload = async () => {
  downloading.value = true;
  try {
    const text = await api<string>('/api/auth/data', {
      responseType: 'text',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(
      new Blob([text], { type: 'application/json' }),
    );
    link.download = `under-the-tree-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
    toast.done(t('data.download.done'));
  } catch (error) {
    toast.failed(errorMessage(error));
  } finally {
    downloading.value = false;
  }
};
</script>

<template>
  <AdminScreen v-bind="screen">
    <div class="flex flex-col gap-1">
      <UiPageContext
        :parts="[{ label: t('data.eyebrow'), to: '/compte' }]"
        :label="t('common.context')"
      />
      <UiPageTitle>{{ t('data.title') }}</UiPageTitle>
    </div>
    <UiList data-testid="data-rows">
      <UiListItem
        v-if="contact"
        :title="t('data.know.title')"
        :subtitle="t('data.know.hint')"
        to="/confidentialite"
        data-testid="data-know"
      />
      <UiListItem
        :title="t('data.download.title')"
        :subtitle="t('data.download.hint')"
        :busy="downloading"
        :on-click="onDownload"
        data-testid="data-download"
      />
      <UiListItem
        :title="t('data.emails.title')"
        :subtitle="t('data.emails.hint')"
        to="/compte/me-prevenir"
      />
    </UiList>
    <UiList>
      <UiListItem
        icon="i-lucide-trash-2"
        tone="danger"
        :title="t('data.delete.title')"
        :subtitle="t('data.delete.hint')"
        to="/compte/donnees/supprimer"
        data-testid="data-delete"
      />
    </UiList>
    <template v-if="contact">
      <p class="px-1 text-sm text-toned" data-testid="data-contact">
        {{ contactText[0]
        }}<a :href="`mailto:${contact}`" class="font-bold text-primary">{{
          t('data.contactLink')
        }}</a
        >{{ contactText[1] }}
      </p>
      <p class="px-1 text-sm text-toned">
        {{ cnilText[0]
        }}<a
          href="https://www.cnil.fr"
          rel="noopener noreferrer"
          class="font-bold text-primary"
          >{{ t('data.cnilLink') }}</a
        >{{ cnilText[1] }}
      </p>
    </template>
  </AdminScreen>
</template>
