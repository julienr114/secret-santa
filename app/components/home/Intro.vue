<script setup lang="ts">
// The presentation page (ticket 125, maquettes Landing and LandingDesktop):
// what Under the Tree is, for someone who is not logged in, with the two
// ways in. One page for both layouts: on a phone everything stacks and the
// blocks are cards; on a large screen the blocks alternate text and a
// phone drawn around a capture of the app, and « Et aussi » takes three
// columns. Every block describes what exists, and the one on the AI is
// there from the start (ticket 133), and since ticket 185 it is a section like
// the others, right after « Les listes ».
import { barIsSolid } from '#shared/utils/landingBar';
import { bubbleDelay } from '#shared/utils/scrollReveal';
import { MIN_PARTICIPANTS } from '#server/utils/draw';
import { MAX_PARTY_MEMBERS } from '#server/utils/parties';
import { SECRET_SANTA_LIMIT } from '#server/utils/quota';
import bars from '../../../public/landing/bars.json';
const { t, tk, locale, setLocale } = useT();
/** What the Secret Santa allows, from the code: the fourth point of its card. */
const LIMITS = {
  min: MIN_PARTICIPANTS,
  max: MAX_PARTY_MEMBERS,
  limit: SECRET_SANTA_LIMIT,
};
/** Where the two buttons lead once the account exists (ticket 196). */
const AFTER = {
  organise: '/e/nouvelle?pour=secret-santa',
  list: '/listes/nouvelle',
} as const;
const signupTo = (next: string) => ({
  path: '/login',
  query: { mode: 'signup', next },
});

/** The pictures of the large screen: made by scripts/landing-captures.ts. */
const shot = (name: string) => `/landing/${name}-${locale.value}.jpg`;
/** The colours of the top and of the bottom of a picture, read in it. */
const barsOf = (name: string): { top: string; bottom: string } | undefined =>
  (bars as Record<string, { top: string; bottom: string }>)[
    `${name}-${locale.value}`
  ];

type Block = {
  key: 'santa' | 'ideas' | 'game' | 'lists';
  emoji: string;
  shade: 'coral' | 'sky' | 'lilac' | 'mint';
  points: readonly string[];
  /** Its phone sits first on a large screen. */
  phoneFirst: boolean;
  halo: string;
  shot: string;
  shotAlt: string;
};
const BLOCKS: readonly Block[] = [
  {
    key: 'santa',
    emoji: '✉️',
    shade: 'coral',
    points: ['p1', 'p2', 'p3', 'p4'],
    phoneFirst: true,
    halo: '255,208,200',
    shot: 'santa',
    shotAlt: 'santa',
  },
  {
    key: 'ideas',
    emoji: '🏷️',
    shade: 'sky',
    points: [],
    phoneFirst: false,
    halo: '207,230,255',
    shot: 'list',
    shotAlt: 'list',
  },
  {
    key: 'game',
    emoji: '🕵️',
    shade: 'lilac',
    points: [],
    phoneFirst: true,
    halo: '230,214,248',
    shot: 'palmares',
    shotAlt: 'palmares',
  },
  {
    key: 'lists',
    emoji: '🎁',
    shade: 'mint',
    points: ['p1', 'p2', 'p3', 'p4'],
    phoneFirst: false,
    halo: '198,241,226',
    shot: 'bylink',
    shotAlt: 'byLink',
  },
];
const DATA_POINTS = ['p1', 'p2', 'p3', 'p4'] as const;
const ALSO = [
  { key: 'phone', icon: 'i-lucide-smartphone' },
  { key: 'moment', icon: 'i-lucide-bell' },
  { key: 'noPassword', icon: 'i-lucide-key-round' },
  { key: 'yearly', icon: 'i-lucide-history' },
  { key: 'languages', icon: 'i-lucide-languages' },
] as const;
const EXAMPLES = ['e1', 'e2', 'e3'] as const;
// The bubbles of the AI come one after another when the section is seen
// (Julien, 30 November 2026), and stay. All there from the start (no
// script, or « reduce motion »): the text is in the page for everyone.
const revealed = ref<number>(EXAMPLES.length);
const phoneBubbles = ref<HTMLElement | null>(null);
const deskBubbles = ref<HTMLElement | null>(null);
onMounted(() => {
  if (
    !('IntersectionObserver' in window) ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }
  revealed.value = 0;
  const timers: number[] = [];
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      EXAMPLES.forEach((_, index) => {
        timers.push(
          window.setTimeout(() => {
            revealed.value = index + 1;
          }, bubbleDelay(index)),
        );
      });
    },
    { threshold: 0.6 },
  );
  for (const group of [phoneBubbles.value, deskBubbles.value]) {
    if (group) observer.observe(group);
  }
  onBeforeUnmount(() => {
    observer.disconnect();
    timers.forEach((timer) => window.clearTimeout(timer));
  });
});
/** How a bubble looks before its turn and after. */
const bubbleClass = (index: number) =>
  index < revealed.value
    ? 'translate-x-0 opacity-100'
    : 'translate-x-4 opacity-0';
const contact = useContact();
// The bar blends into the page at the top and turns white once one reads.
const solid = ref(false);
onMounted(() => {
  const update = () => {
    solid.value = barIsSolid(window.scrollY);
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  onBeforeUnmount(() => window.removeEventListener('scroll', update));
});
</script>

<template>
  <div class="flex min-h-dvh flex-col" data-testid="landing">
    <!-- The bar stays at the top while one reads (Julien, 30 November 2026):
         « Se connecter » is always there, on the phone too. A link to skip
         to the content comes first, for the keyboard. -->
    <a
      href="#contenu"
      class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-default focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-primary focus:ring-2 focus:ring-primary"
      data-testid="landing-skip"
      >{{ t('landing.skip') }}</a
    >
    <div
      class="sticky top-0 z-30 border-b transition-[background-color,border-color,box-shadow] duration-200 motion-reduce:transition-none"
      :class="
        solid
          ? 'border-default bg-default shadow-sm'
          : 'border-transparent bg-transparent'
      "
      :data-solid="solid"
      data-testid="landing-bar"
    >
      <header
        class="mx-auto flex h-14 w-full max-w-[1128px] items-center justify-between px-3 pt-[env(safe-area-inset-top)] lg:h-18 lg:px-6"
      >
        <p
          class="flex items-center gap-1.5 font-display text-lg font-bold text-primary lg:text-[22px]"
        >
          ✦ {{ t('common.appName') }}
        </p>
        <nav
          class="flex items-center gap-1 lg:gap-5"
          :aria-label="t('landing.menu')"
        >
          <LanguageSwitch @change="setLocale" />
          <NuxtLink
            to="/login"
            class="flex min-h-11 items-center px-2 text-base font-bold text-primary"
            data-testid="landing-login-top"
            >{{ t('landing.login') }}</NuxtLink
          >
          <UButton
            to="/login?mode=signup"
            class="hidden h-11 rounded-2xl px-5 text-base font-bold lg:inline-flex"
            :label="t('landing.create')"
            data-testid="landing-create-top"
          />
        </nav>
      </header>
    </div>

    <main
      id="contenu"
      tabindex="-1"
      class="mx-auto flex w-full max-w-md grow scroll-mt-20 outline-none flex-col gap-5 px-4 pt-6 pb-6 lg:max-w-[1128px] lg:gap-22 lg:px-6 lg:pt-10 lg:pb-8"
    >
      <section
        class="flex flex-col gap-5 lg:grid lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-12"
      >
        <div class="flex flex-col gap-5">
          <div
            class="flex flex-col items-center gap-2.5 text-center lg:items-start lg:gap-5 lg:text-left"
          >
            <UiIllusTree class="lg:hidden" :label="t('common.appName')" />
            <h1
              class="font-display text-[34px] leading-[1.05] font-bold text-primary lg:hidden"
            >
              {{ t('common.appName') }}
            </h1>
            <p
              class="font-display text-[26px] leading-[1.15] font-bold lg:hidden"
            >
              {{ t('landing.tagline') }}
            </p>
            <h1
              class="hidden font-display text-[56px] leading-[1.05] font-bold text-primary lg:block"
            >
              {{ t('landing.tagline') }}
            </h1>
            <p
              class="text-base leading-[1.4] text-toned lg:text-xl lg:leading-[1.45]"
            >
              {{ t('landing.lead') }}
            </p>
          </div>
          <div class="flex flex-col gap-2.5 lg:flex-row lg:gap-3">
            <UButton
              :to="signupTo(AFTER.organise)"
              block
              class="h-13 justify-center rounded-2xl text-[17px] font-bold lg:w-auto lg:px-7"
              :label="t('landing.organise')"
              data-testid="landing-organise"
            />
            <UButton
              :to="signupTo(AFTER.list)"
              block
              variant="outline"
              class="h-12 justify-center rounded-2xl text-base font-bold lg:h-13 lg:w-auto lg:px-7"
              :label="t('landing.makeList')"
              data-testid="landing-make-list"
            />
          </div>
          <div
            class="flex items-start gap-3 rounded-[18px] bg-mint-100 p-3.5 text-mint-500 lg:self-start"
            data-testid="landing-personal-link"
          >
            <span
              class="flex size-9 shrink-0 items-center justify-center rounded-full"
            >
              <UIcon name="i-lucide-link" class="size-5" aria-hidden="true" />
            </span>
            <span class="flex flex-col gap-0.5 text-sm leading-[1.4]">
              <strong class="text-[15px]">{{
                t('landing.personalLink.title')
              }}</strong>
              {{ t('landing.personalLink.body') }}
            </span>
          </div>
        </div>
        <div class="hidden items-start justify-center gap-5 lg:flex">
          <div class="mt-12">
            <HomePhone
              size="sm"
              facing="right"
              :src="shot('home')"
              :bar="barsOf('home')?.top"
              :bottom="barsOf('home')?.bottom"
              :alt="t('landing.shots.home')"
            />
          </div>
          <HomePhone
            size="sm"
            facing="left"
            :src="shot('palmares')"
            :bar="barsOf('palmares')?.top"
            :bottom="barsOf('palmares')?.bottom"
            :alt="t('landing.shots.palmares')"
          />
        </div>
      </section>

      <section
        v-for="block in BLOCKS"
        :key="block.key"
        class="flex flex-col gap-3.5 rounded-[28px] bg-default p-5 shadow-card lg:grid lg:grid-cols-2 lg:items-center lg:gap-16 lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none"
        :data-testid="`landing-${block.key}`"
      >
        <div
          class="flex flex-col gap-3.5 lg:gap-4"
          :class="block.phoneFirst ? 'lg:order-2' : 'lg:order-1'"
        >
          <div
            class="flex items-center gap-3.5 lg:flex-col lg:items-start lg:gap-4"
          >
            <HomeTile :emoji="block.emoji" :shade="block.shade" large />
            <div class="flex min-w-0 flex-col gap-1 lg:gap-1.5">
              <p
                class="text-xs font-bold tracking-[0.04em] text-primary uppercase"
              >
                {{ tk(`landing.${block.key}.kicker`) }}
              </p>
              <h2
                class="font-display text-[22px] leading-[1.2] font-semibold lg:text-[34px] lg:leading-[1.15] lg:font-bold"
              >
                {{ tk(`landing.${block.key}.title`) }}
              </h2>
            </div>
          </div>
          <p
            class="text-[15px] leading-[1.45] text-toned lg:text-lg lg:leading-normal"
          >
            {{ tk(`landing.${block.key}.text`) }}
          </p>
          <ul v-if="block.points.length > 0" class="flex flex-col gap-2.5">
            <li
              v-for="point in block.points"
              :key="point"
              class="flex items-start gap-2.5 text-[15px] leading-[1.4]"
            >
              <span
                class="flex size-5.5 shrink-0 items-center justify-center rounded-full bg-mint-100 text-mint-500"
                aria-hidden="true"
              >
                <UIcon name="i-lucide-check" class="size-3.5" />
              </span>
              <span>{{ tk(`landing.${block.key}.${point}`, LIMITS) }}</span>
            </li>
          </ul>
        </div>
        <div
          class="hidden justify-center py-7 lg:flex"
          :class="block.phoneFirst ? 'lg:order-1' : 'lg:order-2'"
          :style="{
            background: `radial-gradient(closest-side, rgba(${block.halo}, 0.95) 0%, rgba(${block.halo}, 0) 100%)`,
          }"
        >
          <HomePhone
            :facing="block.phoneFirst ? 'right' : 'left'"
            :src="shot(block.shot)"
            :bar="barsOf(block.shot)?.top"
            :bottom="barsOf(block.shot)?.bottom"
            :alt="tk(`landing.shots.${block.shotAlt}`)"
          />
        </div>
      </section>

      <section
        class="flex flex-col gap-3.5 rounded-[28px] bg-default p-5 shadow-card lg:grid lg:grid-cols-2 lg:items-center lg:gap-16 lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none"
        data-testid="landing-ai"
      >
        <div class="flex flex-col gap-3.5 lg:order-2 lg:gap-4">
          <div
            class="flex items-center gap-3.5 lg:flex-col lg:items-start lg:gap-4"
          >
            <HomeTile emoji="💬" shade="lilac" large />
            <div class="flex min-w-0 flex-col gap-1 lg:gap-1.5">
              <p
                class="text-xs font-bold tracking-[0.04em] text-primary uppercase"
              >
                {{ t('landing.ai.kicker') }}
              </p>
              <h2
                class="font-display text-[22px] leading-[1.2] font-semibold lg:text-[34px] lg:leading-[1.15] lg:font-bold"
              >
                {{ t('landing.ai.title') }}
              </h2>
            </div>
          </div>
          <p
            class="text-[15px] leading-[1.45] text-toned lg:text-lg lg:leading-normal"
          >
            {{ t('landing.ai.text') }}
          </p>
          <div
            ref="phoneBubbles"
            class="flex flex-col gap-2 lg:hidden"
            role="group"
            :aria-label="t('landing.ai.examples')"
            :data-revealed="revealed"
            data-testid="landing-ai-bubbles"
          >
            <p
              v-for="(example, index) in EXAMPLES"
              :key="example"
              class="max-w-62.5 self-end rounded-[18px_18px_6px_18px] bg-lilac-800 px-3.5 py-2.5 text-[15px] leading-[1.4] font-bold text-white transition duration-300 motion-reduce:transition-none"
              :class="bubbleClass(index)"
            >
              {{ tk(`landing.ai.${example}`) }}
            </p>
          </div>
          <p class="text-sm leading-[1.45] text-toned lg:text-base">
            {{ t('landing.ai.found') }}
          </p>
          <NuxtLink
            to="/ia"
            class="flex min-h-11 items-center gap-1 self-start text-[15px] font-bold lg:text-base"
            data-testid="landing-ai-link"
          >
            {{ t('ia.title') }}
            <UIcon
              name="i-lucide-chevron-right"
              class="size-4.5 text-dimmed"
              aria-hidden="true"
            />
          </NuxtLink>
        </div>
        <div
          class="hidden justify-center py-7 lg:order-1 lg:flex"
          style="
            background: radial-gradient(
              closest-side,
              rgba(230, 214, 248, 0.95) 0%,
              rgba(230, 214, 248, 0) 100%
            );
          "
        >
          <div
            ref="deskBubbles"
            class="flex flex-col gap-3"
            role="group"
            :aria-label="t('landing.ai.examples')"
            :data-revealed="revealed"
            data-testid="landing-ai-bubbles-large"
          >
            <p
              v-for="(example, index) in EXAMPLES"
              :key="example"
              class="max-w-80 self-end rounded-[18px_18px_6px_18px] bg-lilac-800 px-3.5 py-2.5 text-base leading-[1.4] font-bold text-white transition duration-300 motion-reduce:transition-none"
              :class="bubbleClass(index)"
            >
              {{ tk(`landing.ai.${example}`) }}
            </p>
          </div>
        </div>
      </section>

      <section
        class="flex flex-col gap-3.5 rounded-[28px] bg-default p-5 shadow-card lg:grid lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-12 lg:p-10"
        data-testid="landing-data"
      >
        <div class="flex flex-col gap-3.5 lg:items-start lg:gap-4">
          <div
            class="flex items-center gap-3.5 lg:flex-col lg:items-start lg:gap-4"
          >
            <HomeTile emoji="🔒" shade="amber" large />
            <div class="flex min-w-0 flex-col gap-1 lg:gap-1.5">
              <p
                class="text-xs font-bold tracking-[0.04em] text-primary uppercase"
              >
                {{ t('landing.data.kicker') }}
              </p>
              <h2
                class="font-display text-[22px] leading-[1.2] font-semibold lg:text-[34px] lg:leading-[1.15] lg:font-bold"
              >
                {{ t('landing.data.title') }}
              </h2>
            </div>
          </div>
          <p
            class="text-[15px] leading-[1.45] text-toned lg:text-lg lg:leading-normal"
          >
            {{ t('landing.data.text') }}
          </p>
          <div class="flex flex-wrap items-center gap-x-5">
            <NuxtLink
              v-if="contact"
              to="/confidentialite"
              class="flex min-h-11 items-center gap-1 text-[15px] font-bold lg:text-base"
              data-testid="landing-data-link"
            >
              {{ t('data.privacy.title') }}
              <UIcon
                name="i-lucide-chevron-right"
                class="size-4.5 text-dimmed"
                aria-hidden="true"
              />
            </NuxtLink>
            <NuxtLink
              to="/a-propos"
              class="flex min-h-11 items-center gap-1 text-[15px] font-bold lg:text-base"
              data-testid="landing-data-about"
            >
              {{ t('landing.footer.about') }}
              <UIcon
                name="i-lucide-chevron-right"
                class="size-4.5 text-dimmed"
                aria-hidden="true"
              />
            </NuxtLink>
          </div>
        </div>
        <ul class="flex flex-col gap-2.5">
          <li
            v-for="point in DATA_POINTS"
            :key="point"
            class="flex items-start gap-2.5 text-[15px] leading-[1.4]"
          >
            <span
              class="flex size-5.5 shrink-0 items-center justify-center rounded-full bg-mint-100 text-mint-500"
              aria-hidden="true"
            >
              <UIcon name="i-lucide-check" class="size-3.5" />
            </span>
            <span>{{ tk(`landing.data.${point}`) }}</span>
          </li>
        </ul>
      </section>

      <section class="flex flex-col gap-5 lg:gap-5" data-testid="landing-also">
        <h2
          class="mt-3 px-1 text-xs font-bold tracking-[0.04em] text-toned uppercase lg:mt-0 lg:text-center lg:font-display lg:text-[34px] lg:leading-[1.15] lg:tracking-normal lg:text-default lg:normal-case"
        >
          {{ t('landing.also.title') }}
        </h2>
        <ul
          class="-mx-4 flex flex-col border-y border-divider bg-default lg:mx-0 lg:flex-row lg:flex-wrap lg:justify-center lg:gap-4 lg:border-0 lg:bg-transparent"
        >
          <li
            v-for="item in ALSO"
            :key="item.key"
            class="flex items-start gap-3 border-t border-divider px-4 py-3.5 first:border-t-0 lg:w-[calc((100%-2rem)/3)] lg:rounded-[28px] lg:border-0 lg:bg-default lg:p-5 lg:shadow-card"
          >
            <span
              class="flex size-9 shrink-0 items-center justify-center rounded-full bg-coral-100 text-primary"
              aria-hidden="true"
            >
              <UIcon :name="item.icon" class="size-5" />
            </span>
            <span class="flex flex-col gap-0.5">
              <span class="text-base font-semibold">{{
                tk(`landing.also.${item.key}.title`)
              }}</span>
              <span class="text-sm leading-[1.4] text-toned">{{
                tk(`landing.also.${item.key}.text`)
              }}</span>
            </span>
          </li>
        </ul>
      </section>

      <section
        class="mt-3 flex flex-col gap-3.5 text-center lg:items-center"
        data-testid="landing-ready"
      >
        <div class="flex flex-col gap-1.5">
          <h2
            class="font-display text-[22px] leading-[1.2] font-semibold lg:text-[34px] lg:leading-[1.15] lg:font-bold"
          >
            {{ t('landing.ready.title') }}
          </h2>
          <p class="text-[15px] leading-[1.45] text-toned lg:text-lg">
            {{ t('landing.ready.text') }}
          </p>
        </div>
        <div class="flex flex-col gap-2.5 lg:flex-row lg:gap-3">
          <UButton
            :to="signupTo(AFTER.organise)"
            block
            class="h-13 justify-center rounded-2xl text-[17px] font-bold lg:w-auto lg:px-7"
            :label="t('landing.organise')"
            data-testid="landing-ready-organise"
          />
          <UButton
            :to="signupTo(AFTER.list)"
            block
            variant="outline"
            class="h-12 justify-center rounded-2xl text-base font-bold lg:h-13 lg:w-auto lg:px-7"
            :label="t('landing.makeList')"
            data-testid="landing-ready-make-list"
          />
        </div>
      </section>

      <div class="mt-auto flex flex-col gap-1 pt-6">
        <HomeLanguages />
        <HomePublicNav about-first />
      </div>
    </main>
  </div>
</template>
