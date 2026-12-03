<script setup lang="ts">
// The envelope of the page of my Secret Santa (ticket 212, docs/spec/v3/
// secret-santa.md, « Les animations »; maquettes V3SantaBCache,
// V3SantaOuverture, V3SantaRecto): CSS only. Closed, it shakes now and then
// and a touch opens it (a button, « Ouvrir mon enveloppe »; nothing is written
// on it, and the card is not in the page at all). Opening takes 1.5 s: the
// envelope sinks a little, the seal swells and goes, the flap tips back, the
// back flap shows, the card rises out of the pocket, passes in front and
// settles on the envelope, a little askew. Going back in is the same, in
// 0.4 s. With reduced motion: no shaking, no tipping, no turning, only a
// fade of 200 ms from one state to the other.
const props = defineProps<{
  /** The card is out of the envelope (the parent keeps what it holds). */
  open: boolean;
  /** Already open when it shows (the party has passed): a fade only. */
  instant?: boolean;
  /** The result is being asked for: the touch is taken. */
  busy?: boolean;
}>();
const emit = defineEmits<{
  /** A touch on the closed envelope. */
  touch: [];
  /** The card is posed (the end of the opening). */
  opened: [];
  /** The card is back in (the end of the closing). */
  closed: [];
}>();
const { t } = useT();

type Phase = 'closed' | 'opening' | 'open' | 'closing';
const OPEN_MS = 1500;
const CLOSE_MS = 400;
const FADE_MS = 200;
/** What the box measures with the envelope alone, and around the card. */
const CLOSED_HEIGHT = 200;
const AROUND_CARD = 54;
const phase = ref<Phase>(props.open ? 'open' : 'closed');
const box = ref<HTMLElement | null>(null);
const pose = ref<HTMLElement | null>(null);
const touch = ref<HTMLElement | null>(null);
const height = ref<string>(props.open ? 'auto' : `${CLOSED_HEIGHT}px`);
const fading = ref(Boolean(props.open && props.instant));

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const timer = ref<ReturnType<typeof setTimeout>>();
onBeforeUnmount(() => clearTimeout(timer.value));

/** Its room, measured: the card changes the height of the box. */
const open = async () => {
  clearTimeout(timer.value);
  const quiet = reduced();
  fading.value = quiet || Boolean(props.instant);
  if (props.instant) {
    height.value = 'auto';
    phase.value = 'open';
    await nextTick();
    emit('opened');
    return;
  }
  height.value = `${box.value?.offsetHeight ?? CLOSED_HEIGHT}px`;
  phase.value = 'opening';
  await nextTick();
  void box.value?.offsetHeight;
  height.value = `${(pose.value?.offsetHeight ?? 0) + AROUND_CARD}px`;
  timer.value = setTimeout(
    () => {
      height.value = 'auto';
      phase.value = 'open';
      emit('opened');
    },
    quiet ? FADE_MS : OPEN_MS,
  );
};
const close = async () => {
  clearTimeout(timer.value);
  const quiet = reduced();
  fading.value = quiet;
  height.value = `${box.value?.offsetHeight ?? CLOSED_HEIGHT}px`;
  await nextTick();
  // The browser must see this height before the next one, or it does not
  // animate from `auto`.
  void box.value?.offsetHeight;
  phase.value = 'closing';
  height.value = `${CLOSED_HEIGHT}px`;
  timer.value = setTimeout(
    () => {
      phase.value = 'closed';
      // Back in: the focus returns to the envelope, to open it again.
      void nextTick(() => touch.value?.focus({ preventScroll: true }));
      emit('closed');
    },
    quiet ? FADE_MS : CLOSE_MS,
  );
};
watch(
  () => props.open,
  (now) => {
    if (now && phase.value !== 'open' && phase.value !== 'opening') void open();
    if (!now && (phase.value === 'open' || phase.value === 'opening')) {
      void close();
    }
  },
);
onMounted(() => {
  if (props.open && props.instant) emit('opened');
});
const shut = computed(() => phase.value === 'closed');
/** The legend is back as soon as the card goes in. */
const legend = computed(
  () => phase.value === 'closed' || phase.value === 'closing',
);
</script>

<template>
  <div class="flex flex-col">
    <div
      ref="box"
      class="utt"
      :class="[`is-${phase}`, { fading }]"
      :style="{ height }"
      data-testid="envelope"
      :data-phase="phase"
    >
      <div class="utt-e">
        <div class="dos" />
        <div class="rab-o" />
        <div class="poche" />
        <div class="contour" />
        <div class="rab-f" />
        <div class="cachet" aria-hidden="true">✦</div>
      </div>
      <div v-if="!shut" ref="pose" class="pose">
        <slot />
      </div>
      <button
        v-if="shut"
        ref="touch"
        type="button"
        class="touch"
        :aria-label="t('participant.home.envelope.open')"
        :disabled="busy"
        data-testid="envelope-open"
        @click="emit('touch')"
      />
    </div>
    <!-- The legend takes its room in the same movement as the box: it
         leaves as the card comes out and returns as it goes in, so that
         nothing under it jumps. -->
    <div
      class="grid"
      :class="[
        legend ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0',
        phase === 'closing'
          ? 'transition-[grid-template-rows,opacity] duration-400 ease-[ease]'
          : 'transition-[grid-template-rows,opacity] duration-350 ease-[ease]',
        'motion-reduce:transition-none',
      ]"
      :aria-hidden="!legend"
      :inert="!legend"
    >
      <span class="min-h-0 overflow-hidden">
        <span class="block pt-2.5 text-center text-[13.5px] text-toned">{{
          t('participant.home.envelope.hint')
        }}</span>
      </span>
    </div>
  </div>
</template>

<style scoped>
/* The envelope is drawn in a box 270 px high whose pocket is the lower 200:
   closed, the box is lifted by 70 px so that the pocket is at the top of the
   room; open, it is 40 px down, under the card. */
.utt {
  --env-top: -70px;
  position: relative;
  perspective: 1200px;
}
.utt.is-opening,
.utt.is-open,
.utt.is-closing {
  --env-top: 40px;
}
.utt.is-opening {
  transition: height 0.35s ease;
  animation: utt-cut 1.5s linear both;
}
/* Going back in is the opening played backwards, with the same keyframes:
   the room shrinks along the whole of it, smoothly. */
.utt.is-closing {
  transition: height 0.4s ease;
  animation: utt-cut 0.4s linear reverse both;
}
.utt-e {
  position: absolute;
  left: -2px;
  right: -2px;
  top: var(--env-top);
  height: 270px;
  transform-origin: 50% calc(100% - 100px);
}
.utt.is-closed .utt-e {
  animation: utt-shake 4.5s ease-in-out infinite;
}
.utt.is-closed:active {
  transform: scale(0.98);
}
.dos {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 200px;
  border-radius: 18px;
  background: linear-gradient(180deg, #f3cdbf, #ebbcab);
}
.rab-o {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 200px;
  height: 96px;
  background: linear-gradient(0deg, #f3cdbf, #f8dccf);
  clip-path: polygon(0 100%, 50% 0, 100% 100%);
  transform-origin: 50% 100%;
  transform: rotateX(90deg);
}
.poche {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 200px;
  border-radius: 18px;
  background: linear-gradient(175deg, #fde6dc, #f6d2c4);
  clip-path: polygon(0 0, 50% 30%, 100% 0, 100% 100%, 0 100%);
  z-index: 2;
  filter: drop-shadow(0 -1px 0 #ecc3b3);
}
.contour {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 200px;
  border-radius: 18px;
  box-shadow:
    0 0 0 1px #ecc3b3,
    0 6px 16px rgb(120 50 40 / 0.12);
  z-index: 3;
  pointer-events: none;
}
.rab-f {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 104px;
  height: 96px;
  background: linear-gradient(180deg, #fde9e1, #f3cbbd);
  clip-path: polygon(0 0, 100% 0, 50% 100%);
  transform-origin: 50% 0;
  z-index: 4;
  filter: drop-shadow(0 2px 2px rgb(120 80 60 / 0.18));
  border-radius: 14px 14px 0 0;
}
.cachet {
  position: absolute;
  left: 50%;
  bottom: 78px;
  width: 52px;
  height: 52px;
  margin-left: -26px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #e86a5a, #d93a2b 70%);
  box-shadow:
    0 2px 8px rgb(120 30 20 / 0.35),
    inset 0 0 0 4px rgb(255 255 255 / 0.16);
  color: #ffe9e3;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 21px;
  z-index: 5;
}
.pose {
  position: relative;
  margin: 40px 8px 14px;
  z-index: 6;
  transform: rotate(-1.5deg);
  border-radius: 28px;
  background: #ffffff;
  box-shadow:
    0 10px 28px rgb(90 40 60 / 0.22),
    0 0 0 1px rgb(0 0 0 / 0.04);
}
.touch {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 200px;
  z-index: 7;
  background: transparent;
  border: 0;
  border-radius: 18px;
  cursor: pointer;
}

/* The envelope, open: flap back, seal gone. */
.utt.is-opening .rab-f,
.utt.is-open .rab-f,
.utt.is-closing .rab-f {
  transform: rotateX(90deg);
}
.utt.is-opening .rab-o,
.utt.is-open .rab-o,
.utt.is-closing .rab-o {
  transform: rotateX(0);
}
.utt.is-opening .cachet,
.utt.is-open .cachet,
.utt.is-closing .cachet {
  opacity: 0;
  transform: scale(1.5);
}

/* The opening: 1.5 s in all (150 ms = 10 %, 300 ms = 20 %, 350 ms = 23.3 %,
   600 ms = 40 %, 700 ms = 46.7 %, 800 ms = 53.3 %, 1100 ms = 73.3 %). */
.utt.is-opening .utt-e {
  animation:
    utt-sink 1.5s ease-out both,
    utt-drop 1.5s ease both;
}
.utt.is-opening .rab-f {
  animation: utt-flap-shut 1.5s ease-in both;
}
.utt.is-opening .rab-o {
  animation: utt-flap-open 1.5s ease-out both;
}
.utt.is-opening .cachet {
  animation: utt-seal 1.5s ease-in-out both;
}
.utt.is-opening .pose {
  animation: utt-card 1.5s linear both;
}
/* Going back in: the same keyframes, backwards, in 0.4 s. */
.utt.is-closing .utt-e {
  animation:
    utt-sink 0.4s ease-out reverse both,
    utt-drop 0.4s ease reverse both;
}
.utt.is-closing .rab-f {
  animation: utt-flap-shut 0.4s ease-in reverse both;
}
.utt.is-closing .rab-o {
  animation: utt-flap-open 0.4s ease-out reverse both;
}
.utt.is-closing .cachet {
  animation: utt-seal 0.4s ease-in-out reverse both;
}
.utt.is-closing .pose {
  animation: utt-card 0.4s linear reverse both;
}

@keyframes utt-shake {
  0%,
  70%,
  100% {
    transform: rotate(0);
  }
  74% {
    transform: rotate(-2deg);
  }
  78% {
    transform: rotate(2deg);
  }
  82% {
    transform: rotate(-1deg);
  }
  86% {
    transform: rotate(0.5deg);
  }
}
@keyframes utt-sink {
  0%,
  20%,
  100% {
    transform: scale(1);
  }
  10% {
    transform: scale(0.98);
  }
}
@keyframes utt-seal {
  0%,
  10% {
    opacity: 1;
    transform: scale(1);
  }
  23.3%,
  100% {
    opacity: 0;
    transform: scale(1.5);
  }
}
@keyframes utt-drop {
  0% {
    top: -70px;
  }
  23.3%,
  100% {
    top: 40px;
  }
}
@keyframes utt-flap-shut {
  0%,
  20% {
    transform: rotateX(0);
  }
  40%,
  100% {
    transform: rotateX(90deg);
  }
}
@keyframes utt-flap-open {
  0%,
  40% {
    transform: rotateX(90deg);
  }
  53.3%,
  100% {
    transform: rotateX(0);
  }
}
/* The card: inside the pocket, behind it (z 1), then up 130 px above the
   envelope, in front of it (z 6) and down to rest askew. */
@keyframes utt-card {
  0%,
  46.7% {
    transform: translateY(340px) rotate(0);
    z-index: 1;
    animation-timing-function: cubic-bezier(0.2, 0.8, 0.3, 1);
  }
  73.2% {
    transform: translateY(-130px) rotate(0);
    z-index: 1;
  }
  73.3% {
    transform: translateY(-130px) rotate(0);
    z-index: 6;
    animation-timing-function: cubic-bezier(0.3, 0.7, 0.3, 1);
  }
  100% {
    transform: translateY(0) rotate(-1.5deg);
    z-index: 6;
  }
}
/* What would go out under the envelope is cut, until the card is in front. */
@keyframes utt-cut {
  0%,
  73.2% {
    clip-path: inset(-60px -40px calc(100% - 310px) -40px);
  }
  73.3%,
  100% {
    clip-path: inset(-60px -40px -40px -40px);
  }
}
@keyframes utt-fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* Reduced motion: no shaking, tipping or turning; a fade of 200 ms. */
@media (prefers-reduced-motion: reduce) {
  .utt.is-closed .utt-e,
  .utt.is-opening .utt-e,
  .utt.is-closing .utt-e,
  .utt.is-opening,
  .utt.is-closing,
  .utt.is-opening .rab-f,
  .utt.is-opening .rab-o,
  .utt.is-opening .cachet,
  .utt.is-closing .rab-f,
  .utt.is-closing .rab-o,
  .utt.is-closing .cachet {
    animation: none;
    transition: none;
  }
  .utt.is-opening .rab-f,
  .utt.is-open .rab-f,
  .utt.is-closing .rab-f,
  .utt.is-opening .rab-o,
  .utt.is-open .rab-o,
  .utt.is-closing .rab-o,
  .utt.is-opening .cachet,
  .utt.is-open .cachet,
  .utt.is-closing .cachet {
    transform: none;
  }
  .utt.is-opening .rab-f,
  .utt.is-open .rab-f,
  .utt.is-closing .rab-f {
    opacity: 0;
  }
  .utt.is-opening .pose,
  .utt.is-open .pose,
  .utt.is-closing .pose {
    transform: none;
    animation: utt-fade 0.2s ease both;
  }
  .utt.is-closing .pose {
    animation-direction: reverse;
  }
}
/* A card already open when the page shows (the party is over): a fade. */
.utt.fading .pose {
  animation: utt-fade 0.2s ease both;
}
</style>
