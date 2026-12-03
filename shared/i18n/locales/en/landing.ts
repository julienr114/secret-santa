import type fr from '../fr/landing';
import type { Dict } from '../../types';
export default {
  title: 'Under the Tree: Secret Santa and gift lists',
  description:
    'The surprise, without the duplicates. Secret Santa and gift lists for the whole family. Free, no ads, no tracking.',
  tagline: 'The surprise, without the duplicates.',
  lead: 'Secret Santa and gift lists for the whole family.',
  create: 'Create an account',
  login: 'Log in',
  organise: 'Organise a Secret Santa',
  makeList: 'Make my gift list',
  skip: 'Skip to the content',
  menu: 'Main menu',
  personalLink: {
    title: 'A link from an email?',
    body: 'It opens as it is, no account needed.',
  },
  santa: {
    kicker: 'Secret Santa',
    title: 'A truly secret draw',
    text: 'Everyone finds out their name on their phone. Even the organiser doesn’t know who gives to whom, unless they look at a result: everyone sees it.',
    p1: 'Not yourself, not your partner, not the same person as last year.',
    p2: 'The link goes out by email, or by WhatsApp for those without one.',
    p3: 'Everything is noted in a journal open to all. Cheating doesn’t get through.',
    p4: 'From {min} to {max} participants, and up to {limit} Secret Santas organised at once.',
  },
  ideas: {
    kicker: 'Gift ideas',
    title: 'Gift ideas, so you don’t miss',
    text: 'Everyone notes their wishes, tastes and sizes. Whoever drew you will know what to give.',
  },
  game: {
    kicker: 'The game',
    title: 'Who’s my Santa?',
    text: 'A little extra fun. Before the big day, everyone investigates who is giving to them. On the day, the awards… and a few surprises.',
  },
  lists: {
    kicker: 'Gift lists',
    title: 'A gift list for every occasion',
    text: 'Christmas, birthday, new baby, wedding, housewarming. Gift ideas are noted, and family and friends tick what they give.',
    p1: 'No more identical gifts.',
    p2: 'A big gift? Chip in together.',
    p3: 'Two people on the same gift list, live.',
    p4: 'Every gift list of the occasion, in one place.',
  },
  data: {
    kicker: 'The data',
    title: 'Nothing to sell',
    text: 'An app made by one person, for their people. Not a business model.',
    p1: 'Zero ads, zero tracking, zero reselling.',
    p2: 'No password, no phone number.',
    p3: 'Every screen says who will see what is written.',
    p4: 'Emails switch off in one tap, and data downloads or deletes at any time.',
  },
  also: {
    title: 'And also',
    phone: {
      title: 'Like a real app',
      text: 'It installs on the home screen, iPhone or Android.',
    },
    moment: {
      title: 'No spam',
      text: 'A notification when it matters, a summary in the morning, and that’s it.',
    },
    noPassword: {
      title: 'No password',
      text: 'A link or a code by email, and off you go.',
    },
    yearly: {
      title: 'From year to year',
      text: 'Occasions, exclusions and past draws stay.',
    },
    languages: {
      title: 'In three languages',
      text: 'French, English, German.',
    },
  },
  ai: {
    kicker: 'The AI',
    title: 'One sentence, and it’s done',
    text: 'An AI plugged into Under the Tree fills in the gift lists and prepares the Secret Santa. With Claude, ChatGPT, Le Chat, or any other MCP-compatible AI.',
    e1: 'Add a 16-inch bike to Leo’s gift list.',
    e2: 'What’s left to give Grandma?',
    e3: 'Organise the Christmas Secret Santa, budget €30.',
    r1: 'Added to Leo’s gift list.',
    r2: 'Two gift ideas left: the blanket and the cookbook.',
    r3: 'Done: the participants are in, the budget is €30. The draw stays up to you.',
    found: 'Everything is then found in the app.',
  },
  ready: {
    title: 'Ready for Christmas?',
    text: 'One account for gift lists and Secret Santas.',
  },
  footer: {
    label: 'Public pages',
    about: 'Who made this',
    languages: 'Languages',
  },
  shots: {
    home: 'The home of an account, by occasion',
    palmares: 'The awards of the game',
    santa: 'The result of a draw, in its envelope',
    list: 'A gift list shared with the members of the occasion',
    byLink: 'A gift list opened by its link',
  },
} satisfies Dict<typeof fr>;
