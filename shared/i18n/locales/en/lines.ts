// The texts under the lines of the home and of an event
// (docs/spec/v3/lignes.md, ticket 112). No preposition before the name of
// an event: “also: Chez Mamie”.
export default {
  dot: 'new',
  santa: {
    notDrawn: 'Not drawn yet',
    envelope: 'Your envelope is waiting',
    revealedNew: 'Revealed · who gave to whom',
    asked: 'Someone is asking you for gift ideas',
    receiverNews: 'New gift ideas are waiting for you',
    revealed: 'Revealed',
    knows: 'You know who you’re giving to',
  },
  organiser: {
    prepare: 'To prepare',
    participants: {
      one: '{count} participant',
      other: '{count} participants',
    },
    done: 'Done',
    someViewed: '{viewed} of {count} have found out',
    allViewed: 'everyone has found out',
    revealed: 'Revealed',
    over: 'Finished',
  },
  game: {
    titleSanta: 'Who’s my Santa?',
    titleAll: 'Who gives to whom?',
    play: 'Your turn',
    until: 'until {end}',
    played: 'You’ve played',
    answerDay: 'answers on the day',
    waiting: 'Answers on the day',
    palmaresNew: 'The awards are here',
    palmares: 'The awards',
  },
  list: {
    mine: 'My gift list',
    anonymous: 'A gift list',
    titled: '{title}',
    for: {
      one: 'For {a}',
      two: 'For {a} and {b}',
      three: 'For {a}, {b} and {c}',
      more: {
        one: 'For {a}, {b} and {count} other',
        other: 'For {a}, {b} and {count} others',
      },
      me: 'For me',
      twoMe: 'For {a} and me',
      threeMe: 'For {a}, {b} and me',
    },
    of: {
      one: '{a}’s gift list',
      two: '{a} and {b}’s gift list',
      three: '{a}, {b} and {c}’s gift list',
      more: {
        one: 'The gift list of {a}, {b} and {count} other',
        other: 'The gift list of {a}, {b} and {count} others',
      },
    },
    draft: 'Not published yet',
    empty: 'No gift ideas yet',
    ideas: { one: '{count} gift idea', other: '{count} gift ideas' },
    ticked: { one: '{count} gift ticked', other: '{count} gifts ticked' },
    alsoOne: 'also: {name}',
    alsoMany: {
      one: 'also in {count} other occasion',
      other: 'also in {count} other occasions',
    },
    offer: {
      one: 'You’re giving {count} gift',
      other: 'You’re giving {count} gifts',
    },
    newIdeas: { one: '{count} new gift idea', other: '{count} new gift ideas' },
  },
};
