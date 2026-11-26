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
    hint: 'One file, right now: my profile, my events, my lists.',
    done: 'File downloaded',
  },
  emails: {
    title: 'Emails',
    hint: 'A summary in the morning. Stopping them all is here too.',
  },
  delete: {
    title: 'Delete my account',
    hint: 'My address and my lists are erased. In events, only my first name stays, nothing else.',
    erased:
      'Erased: my address, my lists, what I ticked, what I follow, my devices.',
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
      'Under the Tree is made by one person, Julien, for his families. No ads, no trackers, nothing sold. Here is everything the app knows, and who sees it.',
    knows: 'What the app knows, and who sees it',
    rows: {
      name: {
        title: 'Your first name and your icon',
        text: 'The members of your events, and whoever opens a list you are on.',
      },
      email: {
        title: 'Your email address',
        text: 'The organisers of the events you join. It is used to log you in and to tell you things.',
      },
      draw: {
        title: 'Who you give to',
        text: 'Only you. The organiser does not see it. As a last resort, they can look at one result, one at a time: every member then reads it in the journal, with the first name concerned. They can also reveal the draw to the whole event, and the journal says so.',
      },
      list: {
        title: 'Your gift list and your tastes',
        text: 'Whoever you choose in “Who sees your list?”: the members of an event, or only the person who drew you. With a link open to everyone, anyone who has the link.',
      },
      ticks: {
        title: 'What you tick on a list',
        text: 'Those who hold the list see your first name, or “Anonymous” if you choose.',
      },
      journal: {
        title: 'The event’s journal',
        text: 'All members: who opened their envelope, and when. Never who drew whom.',
      },
    },
    never: 'Never asked: a password, a phone number, your location.',
    plainly: 'What you should know, plainly',
    key: 'The draw results are encrypted, but the key is on the server. Whoever hosts the app, Julien, could technically read them. He promises not to.',
    admin:
      'As the administrator, he sees the accounts: the address, the events, the date of the last visit.',
    added: 'If someone else added you',
    addedText:
      'The first email tells you who, and why. You can refuse all emails in one tap, and ask for your first name and address to be removed.',
    children: 'Children',
    childrenText:
      'A list can hold a child’s first name, age and sizes. Only the members of the events the list is in see them. If it is open to everyone, anyone who has the link: whoever holds it can change that link, or stop it. Search engines do not read lists.',
    where: 'Where the data is',
    whereText:
      'With two providers, and nowhere else: Cloudflare for the app and its database, Resend for sending emails.',
    whereNotify:
      'If you turn notifications on, your phone’s own service (Apple, Google, Mozilla) carries an encrypted message it cannot read.',
    howLong: 'For how long',
    howLongText:
      'An account nobody has visited for three years is deleted, after an email that warns. Of past Secret Santas, only what keeps you from drawing the same person again is left.',
    rights: 'Your rights',
    rightsText:
      'At any time you can download your data, delete your account and refuse emails, from “My account”. For anything else, {link}: Julien answers within a month.',
    rightsLink: 'write to Julien',
    cnil: 'If the answer does not suit you, you can complain to the CNIL, the French authority that protects personal data: {link}.',
    open: 'Open “My data”',
    legal: 'Legal notice',
  },
  legal: {
    title: 'Legal notice',
    publisher: 'Publisher',
    publisherText:
      'Under the Tree is published personally and without profit by Julien. Contact: {link}.',
    host: 'Hosting',
    hostText:
      'Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, United States: the app and its database.',
    emails: 'Sending emails',
    emailsText: 'Resend, Inc., United States: sending the app’s emails.',
    data: 'Personal data',
    dataText: 'Everything is on the page “Your data, in plain words”.',
  },
  inactiveEmail: {
    subject: 'Your Under the Tree account will be deleted',
    intro: 'Nobody has logged in to your account for three years.',
    erase:
      'In 30 days it will be deleted, with your address and your lists. In events, only your first name will stay.',
    keep: 'To keep it, log in before then:',
    ignore: 'Otherwise, there is nothing to do.',
  },
} satisfies Dict<typeof fr>;
