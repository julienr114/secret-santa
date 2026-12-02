// Ticket 131 (README 22.26): « My data », « Delete my account », and the
// email that warns of the purge. Texts to be read by Julien before the
// public pages go out.
import type fr from '../fr/data';
import type { Dict } from '../../types';

export default {
  title: 'My data',
  eyebrow: 'My account',
  know: {
    title: 'What the app knows about me',
    hint: 'And who sees it, in plain words.',
  },
  download: {
    title: 'Download my data',
    hint: 'One file, right now: my profile, my events, my gift lists.',
    done: 'File downloaded',
  },
  emails: {
    title: 'Emails',
    hint: 'A summary in the morning. Stopping them all is here too.',
  },
  delete: {
    title: 'Delete my account',
    hint: 'My address and my gift lists are erased. In events, only my first name stays, nothing else.',
    erased:
      'Erased: my address, my gift lists, what I ticked, what I follow, my devices.',
    kept: 'In events, my first name stays, with no address or icon. Other people’s draws do not change.',
    word: 'delete',
    wordLabel: 'To confirm, type “{word}”',
    confirm: 'Delete my account',
    done: 'Your account is deleted',
    lastOrganiser:
      '{parties}: you are the only person organising. Hand the organising over to someone first.',
  },
  contact: 'A question? {link}: Julien answers within a month.',
  contactLink: 'Write to Julien',
  cnil: 'If the answer does not suit you, you can complain to the CNIL: {link}.',
  cnilLink: 'cnil.fr',
  // « Your data, in plain words » and « Legal notice »: public, shown only
  // with the contact address in the configuration. TO BE READ BY JULIEN
  // before they go out (his reading, not a lawyer's).
  privacy: {
    title: 'Your data, in plain words',
    intro:
      'Under the Tree is for running a Secret Santa and sharing gift lists. It is made by one person: me, Julien, for fun as a developer and to show what I can do. The aim is neither to make money nor to collect data: no ads, no trackers, nothing is sold. Here is what the app keeps about you, and who sees it.',
    knows: 'What it keeps, and who sees it',
    rows: {
      name: {
        title: 'Your first name and your icon',
        text: 'Seen by the other members of your events.',
      },
      email: {
        title: 'Your email address',
        text: 'Seen by the people who organise the events you join. It is used to log you in.',
      },
      draw: {
        title: 'Who you give to',
        text: 'Seen by you alone. Not even the person organising: as a last resort they can look at one result at a time. The journal then tells every member, with the first name concerned, but without the result.',
      },
      list: {
        title: 'Your gift list',
        text: 'Seen by you alone while it is a draft. Published, by the members of its occasions, or by anyone with the link if you choose so.',
      },
      ticks: {
        title: 'What you tick on other people’s gift lists',
        text: 'Your first name is seen by the person who holds the gift list, unless you choose “Anonymous”.',
      },
      journal: {
        title: 'An event’s journal',
        text: 'Seen by all members: who found out their draw, and when. Never who drew whom.',
      },
    },
    never: 'Never a password, a phone number or a location.',
    plainly: 'My role',
    key: 'I run the server. The draw results are encrypted, but the key is on that server: I could read them. I don’t. I also see the list of accounts: address, events, last visit.',
    added: 'If someone added you',
    addedText:
      'The first email tells you who, and why. You can refuse all our emails in one tap, and ask me to erase your first name and address.',
    children: 'Children',
    childrenText:
      'A gift list can hold a child’s first name, age and sizes. Only the members of the events concerned see them, or anyone with the link if the gift list is open to everyone. That link can be changed or closed. Search engines don’t read gift lists.',
    where: 'Where the data is',
    whereText:
      'Cloudflare hosts the app and its database, Resend sends the emails. Both companies are American.',
    whereNotify:
      'With notifications, your phone’s service (Apple, Google or Mozilla) carries an encrypted message it can’t read.',
    whereAssistant:
      'If you plug in an AI, it receives what it reads: your people’s first names and ages, your gift ideas. Never a draw result.',
    howLong: 'For how long',
    howLongText:
      'Three years without logging in: your account is deleted, after an email to warn you. Of a past Secret Santa, I only keep what stops you drawing the same person again.',
    rights: 'Your rights',
    rightsText:
      'In “My account” you download your data, delete your account or refuse emails. Anything else: {link}, I answer within a month.',
    rightsLink: 'write to me',
    cnil: 'If my answer doesn’t suit you, you can contact the CNIL, the French personal-data authority: {link}.',
    basis: 'On what basis',
    basisText:
      'The account, the gift lists and the draws: I process them because they are needed for the service you use (legal basis: performance of the service). Security, fighting abuse and the history that stops you drawing the same person again: that is my legitimate interest in keeping the app running.',
    open: 'Open “My data”',
    legal: 'Legal notice',
  },
  legal: {
    title: 'Legal notice',
    publisher: 'Publisher',
    publisherText:
      'Under the Tree is published on a non-professional basis and without profit. Its publisher has given their identity to the host, which the law allows in order to stay anonymous. Contact: {link}.',
    host: 'Hosting',
    hostText:
      'Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, United States: the app and its database.',
    emails: 'Sending emails',
    emailsText:
      'Resend (Plus Five Five, Inc.), United States: sending the app’s emails.',
    data: 'Personal data',
    dataText: 'Everything is on the page “Your data, in plain words”.',
  },
  inactiveEmail: {
    subject: 'Your Under the Tree account will be deleted',
    intro: 'Nobody has logged in to your account for three years.',
    erase:
      'In 30 days it will be deleted, with your address and your gift lists. In events, only your first name will stay.',
    keep: 'To keep it, log in before then:',
    ignore: 'Otherwise, there is nothing to do.',
  },
} satisfies Dict<typeof fr>;
