import { describe, expect, it } from 'vitest';
import {
  cardLine,
  gameState,
  headLine,
  headName,
  listNames,
  mineHomeLine,
  mineVerb,
  shownOnHome,
  gameLine,
  listLine,
  listTitle,
  namesPart,
  organiserLine,
  participantLine,
  peopleNames,
  type GameFacts,
  type ListFacts,
  type LineText,
  type ParticipantFacts,
} from './lines';

/** The keys of a text, and its dot: what each case is about. */
const keys = (line: LineText | null) =>
  line ? { keys: line.parts.map((p) => p.key), dot: line.dot } : null;

describe('participantLine', () => {
  it('keeps the text of an envelope without its news, not its dot (ticket 142)', () => {
    expect(
      keys(
        participantLine({
          drawn: true,
          opened: false,
          envelopeNews: false,
          revealed: false,
          revealSeen: true,
          asked: false,
          receiverNews: false,
        }),
      ),
    ).toEqual({ keys: ['lines.santa.envelope'], dot: false });
  });

  const drawn: ParticipantFacts = {
    drawn: true,
    opened: true,
    envelopeNews: true,
    revealed: false,
    revealSeen: false,
    asked: false,
    receiverNews: false,
  };
  it.each<[string, Partial<ParticipantFacts>, string, boolean]>([
    ['not drawn yet', { drawn: false }, 'lines.santa.notDrawn', false],
    ['my envelope waits', { opened: false }, 'lines.santa.envelope', true],
    [
      'revealed, not looked at',
      { revealed: true },
      'lines.santa.revealedNew',
      true,
    ],
    ['someone asks me for ideas', { asked: true }, 'lines.santa.asked', true],
    [
      'new ideas for the one I drew',
      { receiverNews: true },
      'lines.santa.receiverNews',
      true,
    ],
    [
      'revealed, looked at',
      { revealed: true, revealSeen: true },
      'lines.santa.revealed',
      false,
    ],
    ['otherwise', {}, 'lines.santa.knows', false],
  ])('%s', (_, facts, key, dot) => {
    expect(keys(participantLine({ ...drawn, ...facts }))).toEqual({
      keys: [key],
      dot,
    });
  });

  it('takes the first case that applies', () => {
    expect(
      participantLine({ ...drawn, opened: false, asked: true }).parts[0]?.key,
    ).toBe('lines.santa.envelope');
    expect(
      participantLine({ ...drawn, asked: true, receiverNews: true }).parts[0]
        ?.key,
    ).toBe('lines.santa.asked');
  });
});

describe('organiserLine', () => {
  it('counts the participants of a Secret Santa to prepare', () => {
    expect(
      organiserLine({
        status: 'preparing',
        revealed: false,
        participants: 5,
        viewed: 0,
      }).parts,
    ).toEqual([
      { key: 'lines.organiser.prepare' },
      { key: 'lines.organiser.participants', params: { count: 5 } },
    ]);
  });

  it('says how many discovered, then everyone', () => {
    const drawn = {
      status: 'drawn' as const,
      revealed: false,
      participants: 8,
    };
    expect(organiserLine({ ...drawn, viewed: 6 }).parts[1]).toEqual({
      key: 'lines.organiser.someViewed',
      params: { viewed: 6, count: 8 },
    });
    expect(organiserLine({ ...drawn, viewed: 8 }).parts[1]?.key).toBe(
      'lines.organiser.allViewed',
    );
  });

  it('says revealed, then over', () => {
    expect(
      keys(
        organiserLine({
          status: 'drawn',
          revealed: true,
          participants: 8,
          viewed: 3,
        }),
      ),
    ).toEqual({ keys: ['lines.organiser.revealed'], dot: false });
    expect(
      keys(
        organiserLine({
          status: 'closed',
          revealed: true,
          participants: 8,
          viewed: 8,
        }),
      ),
    ).toEqual({ keys: ['lines.organiser.over'], dot: false });
  });
});

describe('gameLine', () => {
  const open: GameFacts = {
    shown: true,
    open: true,
    played: false,
    resultsOut: false,
    resultsSeen: false,
    palmaresNews: true,
    playNews: true,
    endsAt: '2026-12-25T17:00:00.000Z',
  };
  it('is not shown without the game, the draw, or me in it', () => {
    expect(gameLine({ ...open, shown: false })).toBeNull();
  });

  it.each<[string, Partial<GameFacts>, string[], boolean]>([
    ['open, not played', {}, ['lines.game.play', 'lines.game.until'], true],
    [
      'open, played',
      { played: true },
      ['lines.game.played', 'lines.game.answerDay'],
      false,
    ],
    ['closed, no palmarès yet', { open: false }, ['lines.game.waiting'], false],
    [
      'the palmarès, not seen',
      { open: false, resultsOut: true },
      ['lines.game.palmaresNew'],
      true,
    ],
    [
      'the palmarès, seen',
      { open: false, resultsOut: true, resultsSeen: true },
      ['lines.game.palmares'],
      false,
    ],
  ])('%s', (_, facts, expected, dot) => {
    expect(keys(gameLine({ ...open, ...facts }))).toEqual({
      keys: expected,
      dot,
    });
  });

  it('lights the dot only by a news not seen yet (ticket 142)', () => {
    expect(gameLine({ ...open, playNews: false })?.dot).toBe(false);
    expect(
      gameLine({ ...open, open: false, resultsOut: true, palmaresNews: false })
        ?.dot,
    ).toBe(false);
  });

  it('gives the end of the game to write', () => {
    expect(gameLine(open)?.parts[1]?.end).toBe('2026-12-25T17:00:00.000Z');
  });
});

describe('namesPart', () => {
  it('says one, two, three names, then counts', () => {
    expect(namesPart('p', ['Mamie'])).toEqual({
      key: 'p.one',
      params: { a: 'Mamie' },
    });
    expect(namesPart('p', ['Léo', 'Zoé'])).toEqual({
      key: 'p.two',
      params: { a: 'Léo', b: 'Zoé' },
    });
    expect(namesPart('p', ['Léo', 'Zoé', 'Hugo'])).toEqual({
      key: 'p.three',
      params: { a: 'Léo', b: 'Zoé', c: 'Hugo' },
    });
    expect(namesPart('p', ['Léo', 'Zoé', 'Hugo', 'Inès'])).toEqual({
      key: 'p.more',
      params: { a: 'Léo', b: 'Zoé', count: 2 },
    });
  });
});

describe('peopleNames', () => {
  const leo = { name: 'Léo', me: false };
  const zoe = { name: 'Zoé', me: false };
  const me = { name: 'Hugo', me: true };

  it('puts « moi » last', () => {
    expect(peopleNames('p', [me, leo, zoe])).toEqual({
      key: 'p.threeMe',
      params: { a: 'Léo', b: 'Zoé' },
    });
    expect(peopleNames('p', [leo, me])).toEqual({
      key: 'p.twoMe',
      params: { a: 'Léo' },
    });
    expect(peopleNames('p', [me])).toEqual({ key: 'p.me' });
  });

  it('says the names alone without me, and nothing for nobody', () => {
    expect(peopleNames('p', [leo, zoe])).toEqual({
      key: 'p.two',
      params: { a: 'Léo', b: 'Zoé' },
    });
    expect(peopleNames('p', [])).toBeNull();
  });

  it('counts me among the others past two names', () => {
    expect(
      peopleNames('p', [leo, zoe, { name: 'Inès', me: false }, me]),
    ).toEqual({ key: 'p.more', params: { a: 'Léo', b: 'Zoé', count: 2 } });
  });
});

const list: ListFacts = {
  holder: true,
  people: [
    { name: 'Léo', me: false },
    { name: 'Zoé', me: false },
    { name: 'Hugo', me: true },
  ],
  holders: ['Hugo'],
  title: '',
  draft: false,
  ideas: 9,
  ticked: 0,
  elsewhere: [],
  offered: 0,
  newIdeas: 0,
  ideasNews: true,
};

describe('listTitle', () => {
  it('is « Ma liste de cadeaux » when I hold it', () => {
    expect(listTitle(list)).toEqual({ key: 'lines.list.mine' });
  });

  it('names those it is made for', () => {
    expect(
      listTitle({
        ...list,
        holder: false,
        people: [{ name: 'Mamie', me: false }],
      }),
    ).toEqual({ key: 'lines.list.of.one', params: { a: 'Mamie' } });
    expect(listTitle({ ...list, holder: false }).key).toBe(
      'lines.list.of.three',
    );
  });

  it('names those who hold a list made for nobody', () => {
    expect(
      listTitle({
        ...list,
        holder: false,
        people: [],
        holders: ['Karim', 'Sofia'],
      }),
    ).toEqual({
      key: 'lines.list.of.two',
      params: { a: 'Karim', b: 'Sofia' },
    });
  });

  it('never leaves « La liste de » bare when nobody can be named', () => {
    const nobody = { ...list, holder: false, people: [], holders: [] };
    expect(listTitle({ ...nobody, title: ' liste 2 ' })).toEqual({
      key: 'lines.list.titled',
      params: { title: 'liste 2' },
    });
    expect(listTitle(nobody)).toEqual({ key: 'lines.list.anonymous' });
  });
});

describe('shownOnHome', () => {
  const nobody = { holder: false, people: [], holders: [] };

  it('shows mine always', () => {
    expect(shownOnHome({ ...nobody, holder: true })).toBe(true);
  });

  it('shows another one that names a person or a holder, empty or not', () => {
    expect(
      shownOnHome({ ...nobody, people: [{ name: 'Mamie', me: false }] }),
    ).toBe(true);
    expect(shownOnHome({ ...nobody, holders: ['Karim'] })).toBe(true);
  });

  it('hides another one nobody can be named for', () => {
    expect(shownOnHome(nobody)).toBe(false);
  });
});

describe('listLine, a list I hold', () => {
  it('says a draft, and nothing else', () => {
    expect(keys(listLine({ ...list, draft: true, ticked: 2 }))).toEqual({
      keys: ['lines.list.draft'],
      dot: false,
    });
  });

  it('says an empty list, and nothing else', () => {
    expect(keys(listLine({ ...list, ideas: 0, ticked: 2 }))).toEqual({
      keys: ['lines.list.empty'],
      dot: false,
    });
  });

  it('says whom it is for, me last', () => {
    expect(listLine(list).parts).toEqual([
      { key: 'lines.list.for.threeMe', params: { a: 'Léo', b: 'Zoé' } },
    ]);
    expect(
      listLine({
        ...list,
        people: [
          { name: 'Léo', me: false },
          { name: 'Hugo', me: true },
        ],
      }).parts[0],
    ).toEqual({ key: 'lines.list.for.twoMe', params: { a: 'Léo' } });
    expect(
      listLine({
        ...list,
        people: [
          { name: 'Léo', me: false },
          { name: 'Zoé', me: false },
          { name: 'Inès', me: false },
          { name: 'Hugo', me: true },
        ],
      }).parts[0],
    ).toEqual({
      key: 'lines.list.for.more',
      params: { a: 'Léo', b: 'Zoé', count: 2 },
    });
    expect(
      listLine({
        ...list,
        people: [
          { name: 'Léo', me: false },
          { name: 'Zoé', me: false },
        ],
      }).parts[0],
    ).toEqual({ key: 'lines.list.for.two', params: { a: 'Léo', b: 'Zoé' } });
  });

  it('counts the ideas of a list for me alone, or for nobody', () => {
    const mine = { ...list, people: [{ name: 'Hugo', me: true }] };
    expect(listLine(mine).parts).toEqual([
      { key: 'lines.list.ideas', params: { count: 9 } },
    ]);
    expect(listLine({ ...list, people: [] }).parts[0]?.key).toBe(
      'lines.list.ideas',
    );
  });

  it('says the ticks since my visit first, with the dot', () => {
    expect(keys(listLine({ ...list, ticked: 2, elsewhere: ['A'] }))).toEqual({
      keys: ['lines.list.for.threeMe', 'lines.list.ticked'],
      dot: true,
    });
  });

  it('then the other events, with no preposition before a name', () => {
    expect(listLine({ ...list, elsewhere: ['Chez Mamie'] }).parts[1]).toEqual({
      key: 'lines.list.alsoOne',
      params: { name: 'Chez Mamie' },
    });
    expect(listLine({ ...list, elsewhere: ['A', 'B'] }).parts[1]).toEqual({
      key: 'lines.list.alsoMany',
      params: { count: 2 },
    });
  });
});

describe('listLine, someone else’s list', () => {
  const theirs = { ...list, holder: false };
  it.each<[string, Partial<ListFacts>, string[], boolean]>([
    ['empty', { ideas: 0, newIdeas: 0 }, ['lines.list.empty'], false],
    [
      'I offer, and something new',
      { offered: 2, newIdeas: 1 },
      ['lines.list.offer', 'lines.list.newIdeas'],
      true,
    ],
    ['something new', { newIdeas: 3 }, ['lines.list.newIdeas'], true],
    [
      'something new, its news seen elsewhere',
      { newIdeas: 3, ideasNews: false },
      ['lines.list.newIdeas'],
      false,
    ],
    ['I offer', { offered: 2 }, ['lines.list.offer'], false],
    ['otherwise', {}, ['lines.list.ideas'], false],
  ])('%s', (_, facts, expected, dot) => {
    expect(keys(listLine({ ...theirs, ...facts }))).toEqual({
      keys: expected,
      dot,
    });
  });

  it('counts a list never opened as all new', () => {
    expect(listLine({ ...theirs, ideas: 4, newIdeas: 4 }).parts).toEqual([
      { key: 'lines.list.newIdeas', params: { count: 4 } },
    ]);
  });
});

describe('gameState', () => {
  const game: GameFacts = {
    shown: true,
    open: false,
    played: false,
    resultsOut: false,
    resultsSeen: false,
    palmaresNews: false,
    playNews: false,
    endsAt: null,
  };

  it('is null when the game is not shown', () => {
    expect(gameState({ ...game, shown: false })).toBeNull();
  });

  it('goes from waiting, to my turn, to played, to the palmarès', () => {
    expect(gameState(game)).toBe('waiting');
    expect(gameState({ ...game, open: true })).toBe('play');
    expect(gameState({ ...game, open: true, played: true })).toBe('played');
    expect(gameState({ ...game, open: true, resultsOut: true })).toBe(
      'palmares',
    );
  });
});

describe('listNames', () => {
  it('names the people a list is made for, else those who hold it', () => {
    expect(listNames(list)).toEqual(['Léo', 'Zoé', 'Hugo']);
    expect(listNames({ ...list, people: [], holders: ['Camille'] })).toEqual([
      'Camille',
    ]);
  });
});

describe('mineHomeLine', () => {
  it('says whom it is for, or its gifts when it is for me alone (ticket 209)', () => {
    expect(
      mineHomeLine({ ...list, people: [{ name: 'Hugo', me: true }], ideas: 2 })
        .parts,
    ).toEqual([{ key: 'lines.list.ideas', params: { count: 2 } }]);
    expect(mineHomeLine({ ...list, ideas: 6 }).parts).toEqual([
      { key: 'lines.list.for.threeMe', params: { a: 'Léo', b: 'Zoé' } },
    ]);
  });

  it('leaves a draft and an empty list to the verb, and lights its dot for the gifts ticked', () => {
    expect(mineHomeLine({ ...list, draft: true }).parts).toEqual([
      { key: 'lines.list.for.threeMe', params: { a: 'Léo', b: 'Zoé' } },
    ]);
    expect(mineHomeLine({ ...list, ideas: 0 }).parts.map((p) => p.key)).toEqual(
      ['lines.list.for.threeMe'],
    );
    expect(mineHomeLine({ ...list, people: [], ideas: 0 }).parts).toEqual([]);
    expect(
      mineHomeLine({ ...list, people: [], ideas: 2, draft: true }).parts,
    ).toEqual([{ key: 'lines.list.ideas', params: { count: 2 } }]);
    const ticked = mineHomeLine({ ...list, ticked: 2 });
    expect(ticked.dot).toBe(true);
    expect(ticked.parts.at(-1)).toEqual({
      key: 'lines.list.ticked',
      params: { count: 2 },
    });
    expect(mineHomeLine(list).dot).toBe(false);
  });
});

describe('mineVerb', () => {
  it('publishes a draft, writes an empty list, edits the others (ticket 213)', () => {
    expect(mineVerb({ draft: true, ideas: 0 })).toBe('publish');
    expect(mineVerb({ draft: true, ideas: 4 })).toBe('publish');
    expect(mineVerb({ draft: false, ideas: 0 })).toBe('write');
    expect(mineVerb({ draft: false, ideas: 4 })).toBe('edit');
  });
});

describe('headLine', () => {
  const head = { ideas: 8, offered: 0, ideasNews: false };

  it('says « Encore vide », « 8 cadeaux » or « 2 prévus » where I offer', () => {
    expect(headLine({ ...head, ideas: 0 }).parts).toEqual([
      { key: 'home.heads.empty' },
    ]);
    expect(headLine(head).parts).toEqual([
      { key: 'home.heads.gifts', params: { count: 8 } },
    ]);
    expect(headLine({ ...head, offered: 2 }).parts).toEqual([
      { key: 'home.heads.offered', params: { count: 2 } },
    ]);
  });

  it('lights its dot for a news not seen yet', () => {
    expect(headLine({ ...head, ideasNews: true }).dot).toBe(true);
    expect(headLine(head).dot).toBe(false);
  });
});

describe('cardLine', () => {
  it('says the gifts, what I offer and what is new, or « Encore vide »', () => {
    expect(cardLine({ ideas: 4, offered: 1, ideasNews: false }).parts).toEqual([
      { key: 'lines.list.ideas', params: { count: 4 } },
      { key: 'lines.list.offer', params: { count: 1 } },
    ]);
    expect(cardLine({ ideas: 0, offered: 0, ideasNews: false }).parts).toEqual([
      { key: 'home.heads.empty' },
    ]);
    expect(cardLine({ ideas: 3, offered: 0, ideasNews: true }).dot).toBe(true);
  });
});

describe('headName', () => {
  it('names one, two, or the first and the others', () => {
    expect(headName(['Mamie'])).toEqual({
      key: 'home.heads.name.one',
      params: { a: 'Mamie' },
    });
    expect(headName(['Papi', 'Mamine'])).toEqual({
      key: 'home.heads.name.two',
      params: { a: 'Papi', b: 'Mamine' },
    });
    expect(headName(['Tonton', 'Léa', 'Max'])).toEqual({
      key: 'home.heads.name.more',
      params: { a: 'Tonton', count: 2 },
    });
    expect(headName(['Hugo', 'A', 'B', 'C'])).toMatchObject({
      params: { a: 'Hugo', count: 3 },
    });
  });
});
