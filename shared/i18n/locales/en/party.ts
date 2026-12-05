import type fr from '../fr/party';
import type { Dict } from '../../types';

export default {
  category: {
    christmas: 'Christmas',
    birthday: 'Birthday',
    birth: 'Birth',
    wedding: 'Wedding',
    housewarming: 'Housewarming',
    other: 'Other',
  },
  everyYear: 'every year',
  inDays: { one: 'in {count} day', other: 'in {count} days' },
  today: 'today',
  // A birthday made for one of my people (ticket 118): their age.
  age: {
    theirs: { one: 'turning {count}', other: 'turning {count}' },
    mine: { one: 'you turn {count}', other: 'you turn {count}' },
    pastTheirs: { one: 'Turned {count}', other: 'Turned {count}' },
    pastMine: { one: 'You turned {count}', other: 'You turned {count}' },
  },
  members: { one: '{count} member', other: '{count} members' },
  secretSantaTitle: { one: 'The Secret Santa', other: 'The Secret Santas' },
  full: {
    count: '{count} of {max}',
    title: 'The event is full',
    text: '{max} members is the most',
    paused: 'Paused · the event is full',
  },
  secretSanta: {
    row: 'The Secret Santa {year}',
    another: 'Another Secret Santa',
    organise: 'Create a Secret Santa',
    context: 'Secret Santa {year}',
    settings: 'Settings',
    drawSection: 'The draw',
    guessRow: 'Guesses',
    messagesSection: 'The messages',
    joined: 'Someone signs up with the link',
    allViewed: 'Everyone has found out who they drew',
    whichParty: 'The event of the Secret Santa',
    otherOccasion: 'Another occasion',
    already: 'already a Secret Santa this year',
    paused: {
      title: 'New Secret Santas are paused',
      text: 'Those that exist carry on. Come back in a few days.',
    },
    limit: {
      title: 'You already organise {count} Secret Santas',
      text: 'That’s the most for one account.',
      drawn: 'drawn',
      preparing: 'not drawn yet',
    },
  },
  lists: {
    title: 'The gift lists',
    new: 'Create a gift list',
    resume: 'Take up my gift list from last year',
  },
  // The years over (ticket 108, V3FetesPassees, V3FeteAnneePassee).
  past: {
    yearChoice: 'The year',
    years: 'Past years',
    empty: 'No past event yet.',
    gaveTo: 'You gave to {name}',
    gaveToTwo: 'You gave to {name} and {other}',
    offered: {
      one: 'You gave {count} gift',
      other: 'You gave {count} gifts',
    },
    received: {
      one: '{count} gift given',
      other: '{count} gifts given',
    },
    receivedFor: {
      one: '{count} gift given to {name}',
      other: '{count} gifts given to {name}',
    },
    game: 'The game',
    palmares: 'The awards',
  },
  leave: {
    row: 'Leave {name}',
    title: 'Leave “{name}”?',
    listsElsewhere: {
      one: 'Your gift list will leave this event. It stays in your other events.',
      other:
        'Your gift lists will leave this event. They stay in your other events.',
    },
    listsAlone: {
      one: 'Your gift list will leave this event. Only you will see it, until you put it somewhere else.',
      other:
        'Your gift lists will leave this event. Only you will see them, until you put them somewhere else.',
    },
    ticks: 'The gifts you ticked stay planned.',
    secretSanta: 'You will not take part in its Secret Santa next year.',
    confirm: 'Leave the event',
    stay: 'Stay',
    done: 'You left “{name}”',
  },
  create: {
    title: 'What is the occasion?',
    forWhom: 'For whom?',
    me: 'Me',
    someoneElse: 'Someone else',
    name: 'Its name',
    date: 'Its date',
    recurring: 'It comes back every year',
    continue: 'Continue',
    birthdayOf: '{name}’s birthday',
    myBirthday: 'My birthday',
  },
  // « Qui reprendre ? » (V3FeteMembresReprendre, ticket 117): for a Secret
  // Santa or a list, never for the event alone.
  take: {
    row: 'Bring in people from another event',
    rowHint: 'You tick who',
    title: 'Who to bring in?',
    from: 'People from',
    noEmail: 'No email address',
    choose: 'Bring in {name}',
    submit: {
      one: 'Add · {count} person',
      other: 'Add · {count} people',
    },
    done: {
      one: '{count} person added',
      other: '{count} people added',
    },
    none: 'Nobody new to add',
  },
  // The page « Organiser » (ticket 207, V3Organiser, V3OrganiserSansSecret).
  organise: {
    title: 'Organise',
    follow: 'Follow-up',
    drawnOn: 'Drawn on {date}',
    santaSettings: 'Secret Santa settings',
    createText: 'Everyone draws who they give to',
    members: 'Members',
    invite: 'Invite someone',
    inviteText: 'A link to send, or an email address',
    occasion: 'The occasion',
    delete: 'Delete {name}',
    deleteText: 'For the super-admin only',
    deleteEmptyText: 'It has no Secret Santa and no list',
  },
  reglages: {
    eventSection: 'The event',
    eventName: 'Event name',
    organisers: 'Organisers',
    organisersAlone: 'You',
    organisersMore: {
      one: 'You and {count} other',
      other: 'You and {count} others',
    },
    name: 'Name',
    category: 'Category',
    forWhom: 'For',
    nobody: 'Nobody',
    date: 'Date',
    dateValue: '{date} · offered every year',
    dateValueOnce: '{date}',
    recurring: 'Comes back every year',
  },
  rename: {
    title: 'The name',
    description: 'What members see at the top of the event.',
    label: 'Name',
    note: 'The change is written to the event’s journal.',
  },
  deleteEmpty: {
    title: 'Delete {name}?',
    body: 'The event disappears from the home of its {count} members. It has no Secret Santa and no list: nothing else is lost.',
    alone: 'The event disappears from your home.',
  },
} satisfies Dict<typeof fr>;
