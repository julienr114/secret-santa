import { describe, expect, it } from 'vitest';
import { arriveAt, canGoBack, startVisit, stepsBefore } from './visit';

const walk = (positions: [number, string][], from = startVisit(7)) =>
  positions.reduce(
    (visit, [position, path]) => arriveAt(visit, position, path),
    from,
  );

describe('arriveAt', () => {
  it('begins with the page that was opened, which has nothing before it', () => {
    const visit = walk([[7, '/e/noel']]);
    expect(visit).toMatchObject({ trail: ['/e/noel'], index: 0 });
    expect(canGoBack(visit)).toBe(false);
  });

  it('adds a screen for each new entry', () => {
    const visit = walk([
      [7, '/'],
      [8, '/e/noel'],
      [9, '/e/noel/membres'],
    ]);
    expect(visit.trail).toEqual(['/', '/e/noel', '/e/noel/membres']);
    expect(canGoBack(visit)).toBe(true);
  });

  it('replaces the screen when the entry is replaced', () => {
    const visit = walk([
      [7, '/'],
      [8, '/listes/nouvelle'],
      [8, '/listes/l1'],
    ]);
    expect(visit.trail).toEqual(['/', '/listes/l1']);
  });

  it('keeps what is ahead when going back, and forgets it on a new entry', () => {
    const back = walk([
      [7, '/'],
      [8, '/e/noel'],
      [9, '/e/noel/membres'],
      [8, '/e/noel'],
    ]);
    expect(back.trail).toEqual(['/', '/e/noel', '/e/noel/membres']);
    expect(back.index).toBe(1);
    const forward = arriveAt(back, 9, '/quoi-de-neuf');
    expect(forward.trail).toEqual(['/', '/e/noel', '/quoi-de-neuf']);
  });

  it('knows nothing of what came before the visit', () => {
    const visit = walk([[7, '/']]);
    expect(arriveAt(visit, 5, '/avant')).toBe(visit);
  });
});

describe('stepsBefore', () => {
  const visit = walk([
    [7, '/'],
    [8, '/quoi-de-neuf'],
    [9, '/listes/l1'],
    [10, '/listes/l1/supprimer'],
  ]);

  it('counts back to the screen before the page', () => {
    expect(stepsBefore(visit, '/listes/l1')).toBe(2);
  });

  it('is null when the page was the first screen, or never shown', () => {
    expect(stepsBefore(walk([[7, '/listes/l1']]), '/listes/l1')).toBeNull();
    expect(stepsBefore(visit, '/listes/l2')).toBeNull();
  });

  it('reads the pages without their language nor their query', () => {
    const german = walk([
      [7, '/de/'],
      [8, '/de/listes/l1?visite=creer'],
    ]);
    expect(stepsBefore(german, '/listes/l1')).toBe(1);
  });
});
