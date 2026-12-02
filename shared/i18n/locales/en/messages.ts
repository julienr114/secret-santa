import type fr from '../fr/messages';
import type { Dict } from '../../types';

export default {
  invitation: {
    greeting: 'Hi {firstName}! 🎁',
    body: 'You’re in: the Secret Santa of {groupName} ({editionLabel}).',
    cta: 'Open your link and write your gift list:',
    subject: 'your link, {firstName}',
  },
  drawn: {
    greeting:
      '{firstName}, the names are drawn for the {groupName} Secret Santa! 🎁',
    cta: 'Open your link to find out who you are giving a gift to:',
    subject: 'your envelope is waiting',
  },
  reminder: {
    greeting:
      '{firstName}, your envelope for the {groupName} Secret Santa is gathering dust. Open it soon!',
    cta: 'Your link:',
    subject: '{firstName}, your envelope is still waiting',
  },
  redraw: {
    greeting:
      '{firstName}, we’re reshuffling the {groupName} Secret Santa. There’s been a new draw: forget the old one.',
    cta: 'Your link stays the same:',
    subject: '{firstName}, we’re reshuffling, new draw',
  },
  answerRequest: {
    greeting: 'Hi {firstName}! 🎁',
    body: 'The draw of the {groupName} Secret Santa ({editionLabel}) is already done, outside the app. For what comes next, we meet in the app.',
    how: 'How it works: on your page, you say who you’re giving a gift to. Your answer stays secret, nobody else sees it.',
    hints:
      'You can already write your gift list for the person giving to you. Once everyone has answered, each of us reads the gift list of the person they give to: a single missing answer keeps the gift lists closed.',
    game: '🔍 And for fun: Guess the Giver, a guessing game where everyone tries to guess who gives them their present. Answer on the big day!',
    cta: 'Your personal link, to answer:',
    subject: 'who are you giving to, {firstName}?',
  },
  answerReminder: {
    greeting:
      '{firstName}, the {groupName} Secret Santa is only waiting for you! 🎁',
    cta: 'Say who you’re giving a gift to: once everyone has answered, each one sees their person’s gift list.',
    subject: 'we’re waiting for your answer, {firstName}',
  },
  answerCheck: {
    greeting: '{firstName}, could you check your answer? 🎁',
    body: 'There’s a knot in the Secret Santa of {groupName}: two answers don’t fit together.',
    cta: "Check who you're giving a gift to, and correct it if needed:",
    subject: 'can you check your answer, {firstName}?',
  },
  guessLine:
    '🔍 Guess the Giver, the Secret Santa guessing game: who gives you your present? Your guesses until {guessEnd}.',
  guessReminder: {
    greeting: 'Hi {firstName}! 🔍',
    body: 'In the {groupName} Secret Santa ({editionLabel}), we’re playing Guess the Giver, a little guessing game.',
    howSanta:
      'How it works: you try to guess who gives you your present. One guess, which you can change until {guessEnd}.',
    howAll:
      'How it works: you try to guess who gives to whom, starting with your own Secret Santa. As many guesses as you like, until {guessEnd}.',
    howAllNeutral:
      'How it works: you try to guess who gives to whom, starting with who gives to you. As many guesses as you like, until {guessEnd}.',
    secret:
      'Nobody sees your guesses before the big day. The answers come when the draw is revealed, with a surprise for all the members: the more of you play, the better it will be.',
    cta: 'Your link, to play:',
    subject: 'guess who gives you your present, {firstName}',
  },
  guessAuto: {
    subject: 'only {days} days left to guess who gives you your present',
    greeting: 'Hello {firstName},',
    body: {
      one: 'In the {groupName} Secret Santa ({editionLabel}), we’re playing Guess the Giver: guessing who gives to whom. {count} person out of {total} has already made a guess. What about you: who gives you your present?',
      other:
        'In the {groupName} Secret Santa ({editionLabel}), we’re playing Guess the Giver: guessing who gives to whom. {count} people out of {total} have already made a guess. What about you: who gives you your present?',
    },
    nobody:
      'In the {groupName} Secret Santa ({editionLabel}), we’re playing Guess the Giver: guessing who gives to whom. Nobody has made a guess yet. What about you: who gives you your present?',
    until: 'You have until {guessEnd}. Answer on the big day, with a surprise.',
    cta: 'Make my guess',
    skipBefore: 'Don’t feel like playing? ',
    skip: 'I’ll sit this one out',
    skipAfter: ', and we won’t remind you again.',
    once: 'This is the only automatic reminder you will get.',
    signature: 'The {groupName} Secret Santa',
  },
  guessMore: {
    subject: 'a few more guesses before the end?',
    greeting: 'Hello {firstName},',
    body: 'You made your guess about your Secret Santa in Guess the Giver, the game of the {groupName} Secret Santa ({editionLabel}). Well played.',
    bodyNeutral:
      'You made your guess about who gives to you in Guess the Giver, the game of the {groupName} Secret Santa ({editionLabel}). Well played.',
    more: 'You have {days} days left to guess who gives to the others too. The more guesses, the better the surprise on the big day.',
    cta: 'Continue my guesses',
  },
  guessPoint: {
    subject: {
      one: '{count} person hasn’t played Guess the Giver yet',
      other: '{count} people haven’t played Guess the Giver yet',
    },
    greeting: 'Hello {firstName},',
    body: 'For {editionLabel} ({groupName}), {played} people out of {total} have made a guess.',
    missing: {
      one: '{names} hasn’t played yet;',
      other: '{names} haven’t played yet;',
    },
    noEmail: {
      one: '{noEmail} has no email address.',
      other: '{noEmail} have no email address.',
    },
    closes: 'The guesses close on {guessEnd}, in {days} days.',
    auto: {
      one: 'An automatic reminder will go tomorrow to those with an address.',
      other:
        'An automatic reminder will go in {count} days to those with an address.',
    },
    cta: 'Remind them now',
    off: 'You can turn these emails off in the game settings.',
    signature: 'Under the Tree, the app of your Secret Santa',
  },
  guessEnd: {
    subject: 'the guesses for Guess the Giver are closed',
    greeting: 'Hello {firstName},',
    body: {
      one: 'For {editionLabel} ({groupName}), {count} person out of {total} played. The awards are ready: they start as soon as you reveal the draw.',
      other:
        'For {editionLabel} ({groupName}), {count} people out of {total} played. The awards are ready: they start as soon as you reveal the draw.',
    },
    cta: 'Reveal the draw',
    alone: 'If you don’t, it will reveal itself tomorrow at {time}.',
    off: 'You can turn these emails off in the game settings.',
    signature: 'Under the Tree, the app of your Secret Santa',
  },
  guessResults: {
    subject: 'the Guess the Giver awards are here',
    greeting: 'Hello {firstName},',
    body: 'The draw of the {groupName} Secret Santa ({editionLabel}) is revealed, and Guess the Giver, the guessing game, has its awards. You can finally find out who gave you your present, and who had guessed.',
    giftFirst: "If you haven't opened your gift yet, do it first.",
    cta: 'Discover the results',
    once: "You'll only receive this message once.",
    signature: 'The {groupName} Secret Santa',
  },
  subject: {
    event: '{event}: {text}',
    santa: '{event} ({santa}): {text}',
  },
  budget: 'Budget: {budget}.',
  eventDate: 'See you on {eventDate}.',
  email: {
    signatureFrom: '{sender}, for the {groupName} Secret Santa',
    personal: 'This link is yours alone: don’t forward it.',
    signature: 'The {groupName} Secret Santa',
  },
} satisfies Dict<typeof fr>;
