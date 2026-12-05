import type fr from '../fr/journal';
import type { Dict } from '../../types';

export default {
  someone: 'Someone',
  unknown: 'Unknown event',
  events: {
    edition_created: 'The Secret Santa {label} was created',
    party_renamed: 'The event is now called {label}',
    participant_added: '{name} is in',
    participant_removed: '{name} is no longer taking part',
    rules_changed: 'The organizer changed the rules of the draw',
    message_sent: 'The organizer sent {what} to {name}{via}',
    link_copied: "The organizer copied {name}'s link",
    link_shared: "The organizer shared {name}'s link",
    link_regenerated: "{name}'s link was regenerated",
    draw_done: {
      one: 'The draw is done, for {count} participant',
      other: 'The draw is done, for {count} participants',
    },
    draw_cancelled: 'The draw was cancelled. Reason: {reason}',
    results_revealed: 'The organizer revealed the results before the big day',
    result_revealed:
      "The organizer looked at {name}'s result (last-resort access)",
    result_viewed: '{name} opened their envelope',
    avatar_changed: '{name} changed their icon',
    language_changed: '{name} changed their language ({language})',
    edition_closed: 'The Secret Santa {label} is closed',
    draw_revealed: 'The organizer revealed the results of the draw',
    answers_started:
      'The organizer said the draw was made elsewhere: everyone gives their answer',
    answer_given: '{name} gave their answer',
    answer_changed: '{name} changed their answer',
    answers_validated: {
      one: 'The organizer validated the answers: the draw counts for {count} participant',
      other:
        'The organizer validated the answers: the draw counts for {count} participants',
    },
    answers_abandoned: 'The organizer dropped the answers to draw with the app',
    guesses_enabled: 'The game: the guesses are open',
    guesses_closed: 'The game: the guesses are closed',
    guess_results_ready: 'The game: the results are in',
    guess_auto_reminder_sent: {
      one: 'The game: an automatic reminder went to {count} person',
      other: 'The game: an automatic reminder went to {count} people',
    },
    guess_reminder_sent: {
      one: 'The organizer reminded {count} person of the game',
      other: 'The organizer reminded {count} people of the game',
    },
  },
  noReason: 'not given',
  what: {
    invitation: '“Invitation”',
    drawn: '“Draw done”',
    reminder: '“Reminder”',
    redraw: '“New draw”',
    answerRequest: '“Request”',
    answerReminder: '“Reminder”',
    answerCheck: '“To check”',
    other: 'a message',
  },
  via: {
    copy: ' as a copied message',
    share: ' by sharing',
    email: ' by email',
  },
  own: {
    participant_added: 'You’re in',
    participant_removed: 'You’re no longer taking part',
    message_sent: 'The organizer sent you {what}{via}',
    link_copied: 'The organizer copied your link',
    link_shared: 'The organizer shared your link',
    link_regenerated: 'Your link was regenerated',
    result_revealed:
      'The organizer looked in your envelope (last-resort access)',
    result_viewed: 'You opened your envelope',
    avatar_changed: 'You changed your icon',
    language_changed: 'You changed your language ({language})',
    answer_given: 'You gave your answer',
    answer_changed: 'You changed your answer',
  },
  screen: {
    helpLink: 'What is it for?',
    views: 'What the journal shows',
    essential: 'The essentials',
    all: 'Everything',
    showDetail: 'Show the details',
    hideDetail: 'Fold',
    whatMeans: 'What does this mean?',
    understood: 'Got it',
    person: 'Who it is about',
    everyone: 'Everyone',
    me: 'Me ({name})',
    meNote: {
      one: 'Everything about your link and your envelope. If a line did not come from you, tell your organizer.',
      other:
        'Everything about your link and your envelope. If a line did not come from you, tell your organizers.',
    },
  },
  // Ticket 170: who sent, when the event has more than one organiser.
  by: {
    message_sent: '{sender} sent {what} to {name}{via}',
    link_copied: '{sender} copied {name}’s link',
    link_shared: '{sender} shared {name}’s link',
  },
  grouped: {
    result_viewed: '{strong} opened their envelope',
    message_sent: 'The organizer sent {what} to {strong}{via}',
    link_copied: 'The organizer copied {strong}',
    link_shared: 'The organizer shared {strong}',
    participant_added: '{strong} are in',
  },
  groupedCount: {
    result_viewed: { one: '{count} person', other: '{count} people' },
    message_sent: { one: '{count} person', other: '{count} people' },
    link_copied: { one: '{count} link', other: '{count} links' },
    link_shared: { one: '{count} link', other: '{count} links' },
    participant_added: { one: '{count} person', other: '{count} people' },
  },
  help: {
    title: 'What is the journal for?',
    warning: {
      one: 'A line is about you and you did not do it? Tell your organizer: they can renew your link.',
      other:
        'A line is about you and you did not do it? Tell your organizers: they can renew your link.',
    },
    intro: 'To keep the draw honest. Cheating is still possible, but it shows.',
    notes: 'It records',
    notesBody:
      'The draw, each link sent or renewed, each envelope opened, and any look by the organizer in an envelope.',
    never: 'It never says',
    neverBody: 'Who gives to whom, nor anyone’s gift ideas.',
    who: 'All the members see it',
    whoBody: 'Participants and organizers, with the same lines.',
  },
  alert: {
    at: '{day} at {time}',
    happened: 'What happened.',
    why: 'Why it is allowed.',
    changes: 'What it changes.',
    changesYou: 'What it changes for you.',
    result_revealed: {
      title: 'Last-resort access',
      happened:
        'The organizer looked at who {name} gives a gift to. They saw only that result.',
      forOthers: 'Nothing: your envelope and your gift ideas were not seen.',
      forMe:
        'They know who you give a gift to. Nobody else saw it, and your envelope does not change.',
      why: 'In case of doubt or disagreement, it must be possible to check. The organizer has to copy a sentence and accept that all the members will know.',
      changes: 'The other results and the gift ideas were not seen.',
    },
    results_revealed: {
      title: 'Results revealed before the big day',
      happened: 'The organizer revealed who gives to whom, before the big day.',
      why: 'Revealing is allowed from the big day. Earlier, the organizer has to copy a sentence and accept that all the members will know.',
      changes:
        'Your envelope does not change, and all the members can see who gives to whom. The draw can no longer be cancelled.',
    },
    draw_cancelled: {
      title: 'Draw cancelled',
      happened:
        'The organizer cancelled the draw, for the reason written above. The old results are erased.',
      why: 'Someone dropping out, someone forgotten: better to run it again than keep a wrong draw. The reason is written in the journal for all the members.',
      changes:
        'Everyone will get a new message and open a new envelope. The links and the gift ideas do not change.',
    },
  },
} satisfies Dict<typeof fr>;
