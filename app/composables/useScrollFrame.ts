// One listener of the scroll for all the phones of the landing page
// (ticket 199): a frame is read at most once per image, and every phone
// reads it. Only the client starts it, and only when it is wanted (a large
// screen, without « reduce motion »).
export type ScrollFrame = {
  scrollY: number;
  viewport: number;
  /** Counts the frames, so that a phone reads its place again. */
  count: number;
};

const frame = shallowRef<ScrollFrame>({ scrollY: 0, viewport: 0, count: 0 });
const users = ref(0);
const pending = ref(0);
const WANTED =
  '(min-width: 1024px) and (prefers-reduced-motion: no-preference)';

const read = () => {
  pending.value = 0;
  frame.value = {
    scrollY: window.scrollY,
    viewport: window.innerHeight,
    count: frame.value.count + 1,
  };
};
const schedule = () => {
  if (!pending.value) pending.value = window.requestAnimationFrame(read);
};

/**
 * Starts the shared listener while the component lives.
 * @returns Whether the motion is wanted, and the current frame.
 */
export const useScrollFrame = () => {
  const wanted = ref(false);
  onMounted(() => {
    if (!window.matchMedia(WANTED).matches) return;
    wanted.value = true;
    if (users.value === 0) {
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule, { passive: true });
    }
    users.value += 1;
    read();
  });
  onBeforeUnmount(() => {
    if (!wanted.value) return;
    users.value -= 1;
    if (users.value === 0) {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (pending.value) window.cancelAnimationFrame(pending.value);
      pending.value = 0;
    }
  });
  return { wanted, frame };
};
