import type fr from '../fr/notify';
import type { Dict } from '../../types';

export default {
  reminder: {
    subject: 'the big day is near',
    body: '{edition} is on {date}.',
    missing: {
      one: '{count} person hasn’t opened their envelope yet: {names}.',
      other: '{count} people haven’t opened their envelope yet: {names}.',
    },
    next: 'You can send them their link again from the Secret Santa.',
  },
  hello: 'Hello {firstName},',
  helloNoName: 'Hello,',
  settings: 'Change this setting',
  foot: {
    first:
      'What the app knows about you: your first name and this address. Nothing else.',
    firstBy:
      'What the app knows about you: your first name and this address, given by {name}. Nothing else.',
    stopAsk: 'Don’t want these emails?',
    stop: 'Stop receiving emails from Under the Tree',
    reportAsk: 'Does this email seem wrong?',
    reportAskBy: 'Don’t know {name}?',
    report: 'Report this email',
    data: 'What the app does with your data',
  },
  capWarning: {
    subject: {
      day: 'Under the Tree: 70% of today’s emails',
      month: 'Under the Tree: 70% of this month’s emails',
    },
    body: {
      day: '{used} emails sent today, out of {cap}.',
      month: '{used} emails sent this month, out of {cap}.',
    },
    next: 'At 100% of the month, emails stop by themselves, except login links.',
  },
  unfollow: 'Stop following a gift list',
  news: {
    subject: {
      envelope: 'your envelope is waiting',
      ticked: {
        one: '{count} gift was ticked on your gift list',
        other: '{count} gifts were ticked on your gift list',
      },
      tickedOthers: {
        one: '{count} more gift was ticked on your gift list',
        other: '{count} more gifts were ticked on your gift list',
      },
      joined_gift: '{name} joins your group gift',
      revealed: 'the draw is revealed',
      palmares: 'the awards of the game are here',
      joined: '{name} signed up with the link',
      wrong_link: 'someone other than {name} opened their link',
      all_viewed: 'everyone has seen their draw',
      santa_added: '{name} added you to the Secret Santa',
      list_shared: '{name} published their gift list for you',
      game_open: 'your turn to play',
      followed_ideas: {
        one: '{count} new gift idea for {name}',
        other: '{count} new gift ideas for {name}',
      },
      followed_ideasOthers: {
        one: '{count} more new gift idea for {name}',
        other: '{count} more new gift ideas for {name}',
      },
      followed_ideasList: {
        one: '{count} new gift idea on the gift list',
        other: '{count} new gift ideas on the gift list',
      },
      followed_ideasListOthers: {
        one: '{count} more new gift idea on the gift list',
        other: '{count} more new gift ideas on the gift list',
      },
      followed_person: '{name} is on the gift list',
      link_stopped: 'the public link of {name} was stopped',
    },
    footer: 'One email for each piece of news.',
  },
  summary: {
    subject: {
      one: 'Under the Tree: {count} piece of news since yesterday',
      other: 'Under the Tree: {count} pieces of news since yesterday',
    },
    intro: 'Here’s what’s waiting for you.',
    openParty: 'Open the app',
    openList: 'Open the gift list',
    footer: 'Only one summary a day, and only when there’s something new.',
  },
} satisfies Dict<typeof fr>;
