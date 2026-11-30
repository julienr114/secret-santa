import type fr from '../fr/landing';
import type { Dict } from '../../types';
export default {
  title: 'Under the Tree: Secret Santa and gift lists',
  description:
    'The surprise, without the duplicates. Run a truly secret Secret Santa and keep gift lists for every occasion. Free, no ads, no trackers.',
  tagline: 'The surprise, without the duplicates.',
  lead: 'Secret Santa and gift lists for the whole family.',
  create: 'Create an account',
  login: 'Log in',
  skip: 'Skip to the content',
  menu: 'Main menu',
  personalLink: {
    title: 'Got a personal link?',
    body: 'Open it directly: it works without an account.',
  },
  santa: {
    kicker: 'Secret Santa',
    title: 'A truly secret draw',
    text: 'Everyone opens their envelope on their phone. The organiser can’t see who gives to whom. If they look at one result as a last resort, every member knows.',
    p1: 'Not yourself, not your partner, not the same person as past years.',
    p2: 'Everyone gets their link by email. Without an address, you share it by WhatsApp or text.',
    p3: 'A journal every member can read: cheating shows.',
  },
  ideas: {
    kicker: 'Ideas',
    title: 'Ideas, so you don’t miss',
    text: 'Everyone writes their list and their tastes, for all the members or only for the person who drew them.',
  },
  game: {
    kicker: 'The game',
    title: 'Guess the Giver',
    text: 'Before the big day, everyone bets on who gives to whom. On the day, the results come in pictures: the detective, the best hidden, the ideal suspect.',
  },
  lists: {
    kicker: 'Lists',
    title: 'Gift lists, for Christmas or anything else',
    text: 'For Christmas, a birthday, a birth, a wedding or a housewarming. You write everyone’s ideas, and your family and friends tick what they give.',
    p1: 'Nobody gives the same thing twice.',
    p2: 'A gift too big? Chip in together.',
    p3: 'A list can be held by two people, and everything updates live.',
    p4: 'Your people see it with no link to send: you invite them once, not for every list.',
  },
  data: {
    kicker: 'Your data',
    title: 'In plain words, and as little as possible',
    text: 'Under the Tree is made by one person, for their people. It doesn’t live off your data.',
    p1: 'No ads, no trackers, nothing sold: the app follows nobody.',
    p2: 'No password, no phone number.',
    p3: 'On every screen, you know who will see what you write.',
    p4: 'You refuse emails in one tap. You download or delete your data whenever you want.',
  },
  also: {
    title: 'And also',
    phone: {
      title: 'On your phone, like an app',
      text: 'It installs on the home screen, on iPhone and Android alike.',
    },
    moment: {
      title: 'At the right time',
      text: 'A notification when it matters, a summary by email in the morning. Not an email for every move.',
    },
    noPassword: {
      title: 'No password',
      text: 'A link or a code received by email is enough.',
    },
    yearly: {
      title: 'From one year to the next',
      text: 'The event, the exclusions and past Secret Santas are kept.',
    },
    languages: {
      title: 'In three languages',
      text: 'French, English, German: everyone picks theirs.',
    },
  },
  ai: {
    kicker: 'Your AI',
    title: 'You tell it, it takes care of it',
    text: 'Plug in the AI you already use. You talk to it, it keeps the lists and prepares the Secret Santa.',
    examples: 'Examples of requests',
    e1: 'Add a 16-inch bike to Leo’s list.',
    e2: 'What’s left to give Grandma?',
    e3: 'Organise the Christmas Secret Santa, budget €30.',
    found: 'You find everything in the app.',
  },
  ready: {
    title: 'Ready for this year?',
    text: 'One account is enough, to keep a list as well as to run a Secret Santa.',
  },
  footer: {
    label: 'Public pages',
    about: 'Who made this',
    languages: 'Languages',
  },
  shots: {
    home: 'The home of an account',
    palmares: 'The awards of “Guess the Giver”',
    santa: 'A Secret Santa under way',
    list: 'A list with its titles and its stars',
    byLink: 'A list opened by its link',
  },
} satisfies Dict<typeof fr>;
