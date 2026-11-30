import { describe, expect, it } from 'vitest';
import {
  CHAT_CLEAR_MS,
  CHAT_DOTS_MS,
  CHAT_IDLE_MS,
  CHAT_PAUSE_MS,
  CHAT_REPLY_MS,
  CHAT_SEND_MS,
  CHAT_TYPE_MS,
  chatState,
  chatView,
  chatViewPosed,
  exchangeMs,
  loopMs,
} from './landingChat';

const LENGTHS = [10, 20, 30];

describe('chatState', () => {
  it('waits a moment, then types the first request letter by letter', () => {
    expect(chatState(0, LENGTHS)).toMatchObject({
      exchange: 0,
      step: 'typing',
      typed: 0,
    });
    expect(chatState(CHAT_IDLE_MS - 1, LENGTHS).typed).toBe(0);
    expect(chatState(CHAT_IDLE_MS + CHAT_TYPE_MS, LENGTHS).typed).toBe(1);
    expect(chatState(CHAT_IDLE_MS + 9 * CHAT_TYPE_MS, LENGTHS)).toMatchObject({
      step: 'typing',
      typed: 9,
    });
  });

  it('sends the request once typed, then three dots, then the answer, then a pause', () => {
    const typed = CHAT_IDLE_MS + 10 * CHAT_TYPE_MS;
    expect(chatState(typed, LENGTHS)).toMatchObject({
      step: 'sent',
      typed: 10,
    });
    const dots = typed + CHAT_SEND_MS;
    expect(chatState(dots, LENGTHS).step).toBe('dots');
    const reply = dots + CHAT_DOTS_MS;
    expect(chatState(reply, LENGTHS).step).toBe('reply');
    const pause = reply + CHAT_REPLY_MS;
    expect(chatState(pause, LENGTHS).step).toBe('pause');
    expect(chatState(pause + CHAT_PAUSE_MS - 1, LENGTHS)).toMatchObject({
      exchange: 0,
      step: 'pause',
    });
  });

  it('goes on to the next request after the pause', () => {
    expect(chatState(exchangeMs(10), LENGTHS)).toMatchObject({
      exchange: 1,
      step: 'typing',
      typed: 0,
    });
    expect(chatState(exchangeMs(10) + exchangeMs(20), LENGTHS).exchange).toBe(
      2,
    );
  });

  it('clears after the third answer, then starts again at the first', () => {
    const lastEnd = LENGTHS.reduce(
      (sum, length) => sum + exchangeMs(length),
      0,
    );
    expect(chatState(lastEnd - 1, LENGTHS)).toMatchObject({
      exchange: 2,
      step: 'pause',
    });
    expect(chatState(lastEnd, LENGTHS)).toMatchObject({
      exchange: 2,
      step: 'clear',
    });
    expect(chatState(lastEnd + CHAT_CLEAR_MS - 1, LENGTHS).step).toBe('clear');
    expect(chatState(loopMs(LENGTHS), LENGTHS)).toMatchObject({
      exchange: 0,
      step: 'typing',
      typed: 0,
    });
  });

  it('is the same one turn later: a loop', () => {
    const turn = loopMs(LENGTHS);
    [0, 700, 3000, 9000].forEach((time) => {
      const a = chatState(time, LENGTHS);
      const b = chatState(time + 3 * turn, LENGTHS);
      expect(b).toEqual({ ...a, loopTime: a.loopTime });
    });
  });

  it('never goes before the start, and never fails with nothing to say', () => {
    expect(chatState(-50, LENGTHS).step).toBe('typing');
    expect(chatState(1000, [])).toMatchObject({ exchange: 0, typed: 0 });
  });
});

describe('chatView', () => {
  it('shows the letters in the field while typing, nothing sent yet', () => {
    expect(
      chatView(chatState(CHAT_IDLE_MS + 5 * CHAT_TYPE_MS, LENGTHS)),
    ).toEqual({
      done: 0,
      request: false,
      dots: false,
      reply: false,
      typed: 5,
      clearing: false,
    });
  });

  it('shows the bubble, the dots, then the answer', () => {
    const typed = CHAT_IDLE_MS + 10 * CHAT_TYPE_MS;
    expect(chatView(chatState(typed, LENGTHS))).toMatchObject({
      request: true,
      dots: false,
      reply: false,
      typed: 0,
    });
    expect(chatView(chatState(typed + CHAT_SEND_MS, LENGTHS)).dots).toBe(true);
    expect(
      chatView(chatState(typed + CHAT_SEND_MS + CHAT_DOTS_MS, LENGTHS)),
    ).toMatchObject({ dots: false, reply: true });
  });

  it('keeps the exchanges that are over', () => {
    expect(chatView(chatState(exchangeMs(10) + 100, LENGTHS)).done).toBe(1);
  });

  it('says when it clears, and poses all of it without a loop', () => {
    const lastEnd = LENGTHS.reduce(
      (sum, length) => sum + exchangeMs(length),
      0,
    );
    expect(chatView(chatState(lastEnd, LENGTHS)).clearing).toBe(true);
    expect(chatViewPosed(3).done).toBe(3);
  });
});
