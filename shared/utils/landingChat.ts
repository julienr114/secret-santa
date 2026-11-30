// The conversation of the AI on the landing page (Julien, 30 November 2026),
// in a loop: a request is typed by hand in a field, it is sent, three dots
// pulse, the AI answers, a pause, and the next one; after the third the
// conversation is cleared and it starts again. The time is the only thing
// that moves it: `chatState(elapsed, lengths)` says where the loop is, so
// that every border is tested and the component only reads it. Pure.

/** The pause before a request starts to be typed, in milliseconds. */
export const CHAT_IDLE_MS = 500;
/** How long one letter takes to be typed. */
export const CHAT_TYPE_MS = 45;
/** How long the sending of the request takes: the field empties. */
export const CHAT_SEND_MS = 350;
/** How long the three dots pulse. */
export const CHAT_DOTS_MS = 800;
/** How long the answer is on its own, before the pause. */
export const CHAT_REPLY_MS = 1200;
/** The pause once the answer is read, before the next request. */
export const CHAT_PAUSE_MS = 2500;
/** How long the conversation takes to clear after the last answer. */
export const CHAT_CLEAR_MS = 600;

/** Where an exchange is: in the order they come. */
export type ChatStep = 'typing' | 'sent' | 'dots' | 'reply' | 'pause' | 'clear';

export type ChatState = {
  /** The exchange in course, from 0. */
  exchange: number;
  step: ChatStep;
  /** The letters of the request typed so far. */
  typed: number;
  /** The time inside the loop, after the turns that went by. */
  loopTime: number;
};

/**
 * How long one exchange lasts.
 * @param length - The letters of its request.
 * @returns The milliseconds from its first moment to its last.
 */
export const exchangeMs = (length: number): number =>
  CHAT_IDLE_MS +
  length * CHAT_TYPE_MS +
  CHAT_SEND_MS +
  CHAT_DOTS_MS +
  CHAT_REPLY_MS +
  CHAT_PAUSE_MS;

/**
 * How long the whole loop lasts, the clearing included.
 * @param lengths - The letters of each request.
 * @returns The milliseconds of a turn.
 */
export const loopMs = (lengths: readonly number[]): number =>
  lengths.reduce((total, length) => total + exchangeMs(length), 0) +
  CHAT_CLEAR_MS;

/**
 * Where the conversation is after some time.
 * @param elapsed - The milliseconds the conversation has run.
 * @param lengths - The letters of each request, in their order.
 * @returns The exchange, the step and the letters typed.
 */
export const chatState = (
  elapsed: number,
  lengths: readonly number[],
): ChatState => {
  const total = loopMs(lengths);
  const time = total > 0 ? Math.max(0, elapsed) % total : 0;
  const last = Math.max(0, lengths.length - 1);
  // The exchange: the first whose end is after the time.
  const starts = lengths.map((_, index) =>
    lengths
      .slice(0, index)
      .reduce((sum, length) => sum + exchangeMs(length), 0),
  );
  const index = starts.findLastIndex((start) => time >= start);
  if (index < 0)
    return { exchange: 0, step: 'typing', typed: 0, loopTime: time };
  const length = lengths[index] ?? 0;
  const inside = time - (starts[index] ?? 0);
  const typingEnd = CHAT_IDLE_MS + length * CHAT_TYPE_MS;
  const sentEnd = typingEnd + CHAT_SEND_MS;
  const dotsEnd = sentEnd + CHAT_DOTS_MS;
  const replyEnd = dotsEnd + CHAT_REPLY_MS;
  const pauseEnd = replyEnd + CHAT_PAUSE_MS;
  // The clearing is the end of the loop, after the last pause.
  if (index === last && inside >= pauseEnd) {
    return { exchange: last, step: 'clear', typed: length, loopTime: time };
  }
  if (inside < CHAT_IDLE_MS) {
    return { exchange: index, step: 'typing', typed: 0, loopTime: time };
  }
  if (inside < typingEnd) {
    return {
      exchange: index,
      step: 'typing',
      typed: Math.min(
        length,
        Math.floor((inside - CHAT_IDLE_MS) / CHAT_TYPE_MS),
      ),
      loopTime: time,
    };
  }
  const step: ChatStep =
    inside < sentEnd
      ? 'sent'
      : inside < dotsEnd
        ? 'dots'
        : inside < replyEnd
          ? 'reply'
          : 'pause';
  return { exchange: index, step, typed: length, loopTime: time };
};

/** What the conversation shows at a moment. */
export type ChatView = {
  /** The exchanges whose request and answer are both there. */
  done: number;
  /** Whether the request of the exchange in course is there as a bubble. */
  request: boolean;
  /** Whether three dots are there. */
  dots: boolean;
  /** Whether the answer of the exchange in course is there. */
  reply: boolean;
  /** The letters in the field. */
  typed: number;
  /** Whether the whole conversation is clearing. */
  clearing: boolean;
};

/**
 * What is on the screen for a state.
 * @param state - Where the loop is.
 * @returns The bubbles, the dots and the field.
 */
export const chatView = (state: ChatState): ChatView => {
  const sent = state.step !== 'typing';
  return {
    done: state.exchange,
    request: sent,
    dots: state.step === 'dots',
    reply:
      state.step === 'reply' ||
      state.step === 'pause' ||
      state.step === 'clear',
    typed: state.step === 'typing' ? state.typed : 0,
    clearing: state.step === 'clear',
  };
};

/** The view of a conversation that does not move: all of it, posed. */
export const chatViewPosed = (exchanges: number): ChatView => ({
  done: exchanges,
  request: false,
  dots: false,
  reply: false,
  typed: 0,
  clearing: false,
});
