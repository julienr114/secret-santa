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
      'Under the Tree is for running a Secret Santa (everyone gives a gift to a person drawn at random) and for sharing gift lists. I’m Julien: I made it and I host it. No ads, no trackers, nothing is sold. This page says what the app keeps about you and who can read it. You don’t need an account to read it.',
    knows: 'What the app keeps, and who can read it',
    rows: {
      name: {
        title: 'Your first name and your icon',
        text: 'The other members of the events you’re in, and the people who open a gift list you appear on.',
      },
      email: {
        title: 'Your email address',
        text: 'The people who organise an event you join. It is used to send you your login link and what concerns you.',
      },
      draw: {
        title: 'The person you give to',
        text: 'Only you. The person organising can’t see it. If something really goes wrong, they can look at one result at a time: every member then reads it in the event’s journal, with the first name concerned. They can also show the whole draw to everyone, and the journal says that too.',
      },
      list: {
        title: 'Your gift list and your tastes',
        text: 'Only the people you picked in “Who sees your list?”: the members of an event, or just the person who drew you. If you open your list to everyone, anyone with the link can read it.',
      },
      ticks: {
        title: 'What you tick on someone’s list',
        text: 'The people who hold that list see your first name, or “Anonymous” if you prefer.',
      },
      journal: {
        title: 'An event’s journal',
        text: 'All members can read it. It says who found out their draw, and when. It never says who drew whom.',
      },
    },
    never: 'I never ask for a password, a phone number or your location.',
    plainly: 'What may bother you',
    key: 'The draw results are encrypted, but the key is on the server I use. Technically, I could read them. I promise never to.',
    admin:
      'Since I run the app, I can see the list of accounts: the email address, the events and the date of the last visit.',
    added: 'If someone added you without asking',
    addedText:
      'Someone may have typed your first name or address to invite you. In that case, the first email you get says who did it and why. You can refuse all of Under the Tree’s emails in one tap, and ask me to erase your first name and address.',
    children: 'Children',
    childrenText:
      'A gift list can hold a child’s first name, age and sizes. Only the members of the events the list appears in can see them. If the list is open to everyone, anyone with the link can: the person who holds it can change that link or close it. Search engines don’t read lists.',
    where: 'Where your data is',
    whereText:
      'With two services, and nowhere else: Cloudflare, which runs the app and keeps its database, and Resend, which sends the emails.',
    whereNotify:
      'If you turn on notifications on your phone, your phone’s own service (Apple, Google or Mozilla) carries them. It only sees an encrypted message it can’t read.',
    howLong: 'For how long',
    howLongText:
      'An account nobody has logged in to for three years is deleted, after an email that warns you. Of past Secret Santas, I only keep what stops you drawing the same person year after year.',
    rights: 'Your rights',
    rightsText:
      'From “My account” you can at any time download your data, delete your account or refuse emails. For anything else, {link}: I answer within a month.',
    rightsLink: 'write to me',
    cnil: 'If my answer doesn’t suit you, you can contact the CNIL, the French authority that protects personal data: {link}.',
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
