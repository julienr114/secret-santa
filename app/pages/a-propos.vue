<script setup lang="ts">
import { aboutBlocks } from '#shared/utils/about';

// « Qui a fait ça, et pourquoi ? » (ticket 126, APropos, README 22.24):
// public, rendered on the server, asks nothing and follows nobody. Each
// block whose address is missing in the configuration is not shown: the
// profiles (« Mon métier »), the page of donations (« Un café ? »), the
// address to write to. GitHub is the profile, never the repository.
const { t } = useT();
const config = useRuntimeConfig().public;
const blocks = computed(() =>
  aboutBlocks({
    linkedinUrl: String(config.linkedinUrl ?? ''),
    githubUrl: String(config.githubUrl ?? ''),
    coffeeUrl: String(config.coffeeUrl ?? ''),
    contactEmail: String(config.contactEmail ?? ''),
  }),
);
useHead({ title: () => `${t('about.title')} — ${t('common.appName')}` });
const write = computed(() => around(t('about.write', { link: '\u0000' })));
const CARD =
  'flex flex-col gap-3 rounded-[28px] bg-default p-5 shadow-card ring-1 ring-default';
</script>

<template>
  <AuthScreen>
    <div class="flex flex-col items-center gap-3 text-center">
      <UiAvatar :avatar="{ emoji: '🎅', color: 'frost' }" size="xl" />
      <UiPageTitle>{{ t('about.hello') }}</UiPageTitle>
      <p class="text-base leading-[1.4] text-toned">{{ t('about.intro') }}</p>
    </div>
    <section :class="CARD" data-testid="about-why">
      <h2 class="font-display text-[22px] leading-[1.2] font-semibold">
        {{ t('about.why') }}
      </h2>
      <p class="text-base leading-[1.5]">{{ t('about.whyCheat') }}</p>
      <p class="text-base leading-[1.5]">{{ t('about.whyLists') }}</p>
      <p class="text-base leading-[1.5]">{{ t('about.whyMine') }}</p>
    </section>
    <section :class="CARD" data-testid="about-work">
      <h2 class="font-display text-[22px] leading-[1.2] font-semibold">
        {{ t('about.work') }}
      </h2>
      <p class="text-base leading-[1.5]">{{ t('about.workText') }}</p>
      <template v-if="blocks.work">
        <p class="text-base leading-[1.5]">{{ t('about.workProject') }}</p>
        <div class="grid grid-cols-2 gap-2.5">
          <UButton
            v-if="blocks.linkedin"
            :href="blocks.linkedin"
            target="_blank"
            rel="noopener"
            variant="outline"
            block
            size="xl"
            trailing-icon="i-lucide-external-link"
            class="min-h-12 justify-center font-bold"
            :label="t('about.linkedin')"
            data-testid="about-linkedin"
          />
          <UButton
            v-if="blocks.github"
            :href="blocks.github"
            target="_blank"
            rel="noopener"
            variant="outline"
            block
            size="xl"
            trailing-icon="i-lucide-external-link"
            class="min-h-12 justify-center font-bold"
            :label="t('about.github')"
            data-testid="about-github"
          />
        </div>
      </template>
    </section>
    <section v-if="blocks.coffee" :class="CARD" data-testid="about-coffee">
      <div class="flex flex-col gap-1.5">
        <h2 class="font-display text-[22px] leading-[1.2] font-semibold">
          {{ t('about.coffee') }}
        </h2>
        <p class="text-[15px] leading-[1.45] text-toned">
          {{ t('about.coffeeText') }}
        </p>
      </div>
      <UButton
        :href="blocks.coffee"
        target="_blank"
        rel="noopener"
        block
        size="xl"
        icon="i-lucide-coffee"
        trailing-icon="i-lucide-external-link"
        class="min-h-13 justify-center font-bold"
        :label="t('about.coffeeButton')"
        data-testid="about-coffee-link"
      />
      <p class="text-center text-[13px] leading-[1.4] text-toned">
        {{ t('about.coffeeNote') }}
      </p>
    </section>
    <p
      v-if="blocks.contact"
      class="text-center text-[15px] leading-[1.45] text-toned"
      data-testid="about-write"
    >
      {{ write[0]
      }}<a
        :href="`mailto:${blocks.contact}`"
        class="font-semibold text-primary underline"
        >{{ t('about.writeLink') }}</a
      >{{ write[1] }}
    </p>
  </AuthScreen>
</template>
