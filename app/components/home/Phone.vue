<script setup lang="ts">
// A phone drawn around a capture of the app (ticket 125, LandingDesktop;
// docs/refonte/sorbet/capture.py is its source): a metal edge with its
// side buttons, a black bezel, a rounded screen under a status bar, the
// island and the bar at the bottom, a light glare on the glass. Tilted in
// perspective, towards the text it sits beside. Large screens only: the
// parent hides it on a phone, and the image is loaded when it is seen.
// The status bar takes the colour of the top of the capture, read in the
// picture (`public/landing/bars.json`, ticket 190), and its writing is
// white on a dark colour, dark on a light one. The capture keeps its true
// proportions, never cut at the bottom (ticket 196): under it, a small zone
// of the colour of its bottom holds the line of the home, so that the line
// does not sit on the tab bar of the capture.
// Decorative: the text beside it says the same.
import { barInk, phoneScreen } from '#shared/utils/statusBar';
import { phonePose, scrollProgress } from '#shared/utils/scrollReveal';
const props = withDefaults(
  defineProps<{
    /** The capture, 390 px wide. */
    src: string;
    alt?: string;
    size?: 'sm' | 'md';
    /** Which way the phone turns: towards the right, or towards the left. */
    facing?: 'right' | 'left';
    /** The colour of the top of the capture, `#rrggbb`. */
    bar?: string;
    /** The colour of the bottom of the capture, `#rrggbb`. */
    bottom?: string;
  }>(),
  { alt: '', size: 'md', facing: 'right', bar: '#fff6f1', bottom: '#ffffff' },
);
const light = computed(() => barInk(props.bar) === 'light');
const lightBottom = computed(() => barInk(props.bottom) === 'light');
const SIZES = {
  sm: {
    w: 220,
    edge: 42,
    bezel: 6,
    screen: 33,
    bar: 26,
    text: 11,
    island: [66, 16],
    home: 79,
    buttons: [15, 26, 26, 42],
  },
  md: {
    w: 240,
    edge: 46,
    bezel: 7,
    screen: 36,
    bar: 28,
    text: 12,
    island: [72, 17],
    home: 86,
    buttons: [17, 29, 29, 46],
  },
} as const;
const m = computed(() => SIZES[props.size]);
const screen = computed(() => phoneScreen(m.value.w, m.value.bar));
const right = computed(() => props.facing === 'right');
// It comes into place as one scrolls (Julien, 30 November 2026): it turns,
// rises and fades in, stops at 55 % of the window's height, and goes back if
// one scrolls up. In place from the start (no script, a small screen, or
// « reduce motion »): the drawn pose.
const root = ref<HTMLElement | null>(null);
const progress = ref(1);
const moving = ref(false);
const pose = computed(() =>
  phonePose(progress.value, props.facing === 'right' ? 'right' : 'left'),
);
onMounted(() => {
  const wanted = window.matchMedia(
    '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  );
  if (!wanted.matches) return;
  const frameId = ref(0);
  const update = () => {
    frameId.value = 0;
    if (!root.value) return;
    progress.value = scrollProgress(
      root.value.getBoundingClientRect().top,
      window.innerHeight,
    );
    moving.value = progress.value < 1;
  };
  const onScroll = () => {
    if (!frameId.value) frameId.value = window.requestAnimationFrame(update);
  };
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    if (frameId.value) window.cancelAnimationFrame(frameId.value);
  });
});
const frame = computed(() => ({
  padding: '3px',
  borderRadius: `${m.value.edge}px`,
  background:
    'linear-gradient(140deg, #8c7a9e 0%, #3a2a4c 22%, #1a1026 55%, #6d5b80 100%)',
  boxShadow: right.value
    ? '0 1px 2px rgba(43, 27, 61, 0.3), -20px 34px 60px -18px rgba(90, 40, 60, 0.45), -10px 14px 24px -10px rgba(43, 27, 61, 0.28)'
    : '0 1px 2px rgba(43, 27, 61, 0.3), 20px 34px 60px -18px rgba(90, 40, 60, 0.45), 10px 14px 24px -10px rgba(43, 27, 61, 0.28)',
  transform: pose.value.transform,
  opacity: pose.value.opacity,
  willChange: moving.value ? 'transform, opacity' : undefined,
}));
const TOPS = ['17%', '26%', '37%'];
</script>

<template>
  <div
    ref="root"
    class="shrink-0 [perspective:1600px]"
    :data-progress="progress.toFixed(2)"
    aria-hidden="true"
    inert
  >
    <div class="relative" :style="frame">
      <span
        v-for="(top, index) in TOPS"
        :key="top"
        class="absolute -left-[3px] w-[3px] rounded-l-xs bg-linear-to-r from-[#1a1026] to-[#5d4b70]"
        :style="{ top, height: `${m.buttons[index]}px` }"
      />
      <span
        class="absolute -right-[3px] w-[3px] rounded-r-xs bg-linear-to-l from-[#1a1026] to-[#5d4b70]"
        :style="{ top: '29%', height: `${m.buttons[3]}px` }"
      />
      <div
        class="bg-[#0d0614] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
        :style="{ padding: `${m.bezel}px`, borderRadius: `${m.edge - 3}px` }"
      >
        <div
          class="relative flex flex-col overflow-hidden"
          :style="{
            backgroundColor: bar,
            width: `${m.w}px`,
            height: `${screen.total}px`,
            borderRadius: `${m.screen}px`,
          }"
        >
          <div
            class="flex shrink-0 items-center justify-between font-sans font-bold"
            :class="light ? 'text-white' : 'text-default'"
            :style="{
              backgroundColor: bar,
              height: `${m.bar}px`,
              padding: `5px ${m.bar - 7}px 0`,
              fontSize: `${m.text}px`,
              lineHeight: 1,
            }"
          >
            <span>9:41</span>
            <span class="flex items-center gap-1">
              <UIcon name="i-lucide-signal" class="size-3" />
              <UIcon name="i-lucide-wifi" class="size-3" />
              <UIcon name="i-lucide-battery-full" class="size-3.5" />
            </span>
          </div>
          <img
            :src="src"
            :alt="alt"
            width="390"
            height="716"
            loading="lazy"
            decoding="async"
            class="block w-full shrink-0"
            :style="{ height: `${screen.image}px` }"
          />
          <div
            class="relative shrink-0"
            :style="{ backgroundColor: bottom, height: `${screen.home}px` }"
            data-testid="phone-home-zone"
          >
            <span
              class="absolute left-1/2 h-1 rounded-full opacity-35"
              :class="lightBottom ? 'bg-white' : 'bg-plum-900'"
              :style="{
                bottom: `${Math.max(2, Math.round(screen.home * 0.3))}px`,
                width: `${m.home}px`,
                marginLeft: `-${m.home / 2}px`,
              }"
            />
          </div>
          <span
            class="absolute left-1/2 rounded-full bg-[#0d0614]"
            :style="{
              top: '7px',
              width: `${m.island[0]}px`,
              height: `${m.island[1]}px`,
              marginLeft: `-${m.island[0] / 2}px`,
            }"
          />
          <span
            class="pointer-events-none absolute inset-0 bg-[linear-gradient(118deg,rgba(255,255,255,0.2)_0%,rgba(255,255,255,0.05)_22%,rgba(255,255,255,0)_38%)]"
          />
        </div>
      </div>
    </div>
  </div>
</template>
