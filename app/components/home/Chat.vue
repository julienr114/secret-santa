<script setup lang="ts">
// The AI that chats, in a loop (ticket 199, Julien, 30 November 2026): a
// request typed by hand in a field, sent as a violet bubble, three dots, the
// answer in a light bubble, a pause, the next one; after the third the
// conversation clears and starts again. The time is read by the pure
// `chatState` (shared/utils/landingChat.ts); this component only follows it,
// image after image, and only while it is seen. Decorative: the three
// exchanges are written in the page, apart (`landing-ai-text` in Intro).
// With « reduce motion », without script, or before it starts: all of it,
// posed.
import { chatState, chatView, chatViewPosed } from '#shared/utils/landingChat';

const props = withDefaults(defineProps<{ large?: boolean }>(), {
  large: false,
});
const { tk } = useT();
const EXCHANGES = [
  { ask: 'e1', answer: 'r1' },
  { ask: 'e2', answer: 'r2' },
  { ask: 'e3', answer: 'r3' },
] as const;
const asks = computed(() => EXCHANGES.map((x) => tk(`landing.ai.${x.ask}`)));
const answers = computed(() =>
  EXCHANGES.map((x) => tk(`landing.ai.${x.answer}`)),
);
const lengths = computed(() => asks.value.map((text) => text.length));

const root = ref<HTMLElement | null>(null);
const playing = ref(false);
const elapsed = ref(0);
const seen = ref(false);
const hidden = ref(false);
const running = computed(() => playing.value && seen.value && !hidden.value);

const state = computed(() => chatState(elapsed.value, lengths.value));
const view = computed(() =>
  playing.value ? chatView(state.value) : chatViewPosed(EXCHANGES.length),
);
/** Each exchange: what of it is on the screen. */
const shown = computed(() =>
  EXCHANGES.map((_, index) => {
    if (!playing.value || index < view.value.done) {
      return { ask: true, answer: true };
    }
    if (index > view.value.done) return { ask: false, answer: false };
    return { ask: view.value.request, answer: view.value.reply };
  }),
);
const field = computed(() =>
  (asks.value[view.value.done] ?? '').slice(0, view.value.typed),
);

onMounted(() => {
  if (
    !('IntersectionObserver' in window) ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }
  playing.value = true;
  const observer = new IntersectionObserver(
    (entries) => {
      seen.value = entries.some((entry) => entry.isIntersecting);
    },
    { threshold: 0.6 },
  );
  if (root.value) observer.observe(root.value);
  const onVisibility = () => {
    hidden.value = document.hidden;
  };
  document.addEventListener('visibilitychange', onVisibility);
  onBeforeUnmount(() => {
    observer.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
  });
});

// One image after another while it runs; it takes up where it was.
const frameId = ref(0);
const previous = ref(0);
const tick = (now: number) => {
  if (previous.value) elapsed.value += Math.min(now - previous.value, 100);
  previous.value = now;
  frameId.value = window.requestAnimationFrame(tick);
};
const stop = () => {
  if (frameId.value) window.cancelAnimationFrame(frameId.value);
  frameId.value = 0;
  previous.value = 0;
};
watchEffect(() => {
  if (!import.meta.client) return;
  if (running.value && !frameId.value) {
    frameId.value = window.requestAnimationFrame(tick);
  } else if (!running.value) {
    stop();
  }
});
onBeforeUnmount(stop);

const BUBBLE =
  'rounded-[18px] px-3.5 py-2.5 leading-[1.4] font-bold transition duration-300 motion-reduce:transition-none';
</script>

<template>
  <div
    ref="root"
    class="flex h-80 w-full flex-col justify-end gap-3 overflow-hidden rounded-3xl bg-default p-4 shadow-card"
    :class="props.large ? 'max-w-sm text-base' : 'text-[15px]'"
    :data-step="playing ? state.step : 'posed'"
    :data-exchange="playing ? state.exchange : EXCHANGES.length"
    :data-typed="view.typed"
    :data-running="running"
    aria-hidden="true"
    data-testid="landing-ai-chat"
  >
    <div
      class="flex min-h-0 flex-1 flex-col justify-end gap-2 overflow-hidden transition-opacity duration-500 motion-reduce:transition-none"
      :class="view.clearing ? 'opacity-0' : 'opacity-100'"
    >
      <template v-for="(item, index) in EXCHANGES" :key="item.ask">
        <p
          v-if="shown[index]?.ask"
          class="max-w-[85%] self-end rounded-br-md bg-lilac-800 text-white"
          :class="BUBBLE"
          data-testid="landing-ai-ask"
        >
          {{ asks[index] }}
        </p>
        <p
          v-if="shown[index]?.answer"
          class="max-w-[85%] self-start rounded-bl-md bg-lilac-100 text-lilac-900"
          :class="BUBBLE"
          data-testid="landing-ai-answer"
        >
          {{ answers[index] }}
        </p>
      </template>
      <p
        v-if="view.dots"
        class="flex items-center gap-1 self-start rounded-[18px] rounded-bl-md bg-lilac-100 px-4 py-3.5"
        data-testid="landing-ai-dots"
      >
        <span
          v-for="dot in 3"
          :key="dot"
          class="size-2 animate-pulse rounded-full bg-lilac-800"
          :style="{ animationDelay: `${(dot - 1) * 160}ms` }"
        />
      </p>
    </div>
    <p
      class="flex min-h-11 shrink-0 items-center rounded-full border border-default px-4 text-toned"
      data-testid="landing-ai-field"
    >
      <span class="min-w-0 truncate">{{ field }}</span>
      <span
        v-if="playing && state.step === 'typing'"
        class="ml-px inline-block h-5 w-0.5 shrink-0 animate-pulse bg-lilac-800"
      />
    </p>
  </div>
</template>
