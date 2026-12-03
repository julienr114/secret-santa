// The home of the V3 (docs/spec/v3/accueil-et-creation.md, ticket 103).
export default {
  title: 'Home',
  hello: 'Hello {name}',
  helloNobody: 'Hello',
  start: 'Where shall we start?',
  christmas: 'Christmas {year}',
  soon: 'Soon',
  age: { one: 'turning {count}', other: 'turning {count}' },
  prepare: 'Prepare',
  prepareYear: 'Prepare {name}',
  pastMore: {
    one: '{name} and {count} other',
    other: '{name} and {count} others',
  },
  past: 'Past events',
  elsewhere: 'What I’m giving elsewhere',
  /** The small title of the card of a Secret Santa. */
  santa: 'Secret Santa',
  tile: {
    draw: 'The draw',
    give: 'Who do I give to?',
    notDrawn: 'Not drawn yet',
    play: 'Play before {date}',
    playLast: {
      one: 'Only {count} day left to play',
      other: 'Only {count} days left to play',
    },
    playToday: 'Last day to play',
    organise: 'Organize',
    participants: { one: '{count} participant', other: '{count} participants' },
    viewed: '{viewed} of {count} have seen it',
    viewedLong: '{viewed} of {count} have seen their draw',
    allViewed: 'Everyone has seen it',
    launch: 'Start the draw',
  },
  panel: {
    ago: { one: 'it was {count} day ago', other: 'it was {count} days ago' },
    review: 'Look back at {name}',
    organises: 'Organize {name}',
  },
  /** Ticket 213: the small label in capitals over an occasion, by its type. */
  label: {
    christmas: 'Christmas',
    birthday: 'Birthday',
    wedding: 'Wedding',
    birth: 'Birth',
    housewarming: 'Housewarming',
    other: 'Occasion',
  },
  /** Ticket 213: the verb at the head of my gift list. */
  mine: {
    edit: 'Edit my gift list',
    publish: 'Publish my gift list',
    write: 'Write my gift list',
  },
  /** Ticket 217: the tile under « Who wants what? » while my list is a draft. */
  hidden: 'Nobody can see your list',
  heads: {
    title: 'Who wants what?',
    mine: 'My list',
    mineLabel: 'My gift list',
    mineDraftLabel: 'My gift list, as a draft: nobody can see it',
    toWrite: 'To write',
    draft: 'Draft',
    empty: 'Still empty',
    offered: { one: '{count} planned', other: '{count} planned' },
    gifts: { one: '{count} gift', other: '{count} gifts' },
    name: {
      one: '{a}',
      two: '{a} and {b}',
      more: { one: '{a} and {count} other', other: '{a} and {count} others' },
    },
  },
  empty: {
    secretSanta: {
      title: 'A Secret Santa',
      body: 'Everyone draws the person they give a present to.',
      button: 'Create a Secret Santa',
    },
    list: {
      title: 'A gift list',
      body: 'Your gift ideas, ticked by your loved ones so nobody gives the same thing twice.',
      button: 'Write my gift list',
    },
  },
};
