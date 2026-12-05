import type fr from '../fr/participant';
import type { Dict } from '../../types';

export default {
  myList: {
    emptyTitle: 'What I’d like',
    emptyText: 'Whoever draws you will see it. No one else.',
    tastesTitle: 'Say what I like',
    tastesText: 'Three questions, one minute',
    ideaPlaceholder: 'A gift idea…',
    ideaHint: 'A link, a size, a colour: anything helps',
    ideaLabel: 'A gift idea',
    add: 'Add',
    accountNote:
      'An account will be created with your address {email}, to find your gift list again.',
    title: 'Your email address, to write your gift list',
    label: 'Your email address',
    placeholder: 'name@example.com',
    submit: 'Confirm',
    confirm: 'You get a link to confirm it.',
    sent: 'Link sent to {email}: open it to write your gift list. Remember to check your spam.',
  },
  revealed: {
    bannerTitle: 'The draw is no longer secret.',
    bannerBy:
      '{name} revealed it on {date}: everyone can see who gives to whom.',
    bannerOrganizer: {
      one: 'Your organizer revealed it on {date}: everyone can see who gives to whom.',
      other:
        'One of your organizers revealed it on {date}: everyone can see who gives to whom.',
    },
    bannerMe: 'You revealed it on {date}: everyone can see who gives to whom.',
    journal: 'See the journal',
    santaTitle: 'Who gives me my present?',
    santaTitlePast: 'Who gave me my present?',
    santaShow: 'Tap to see, or keep the surprise',
    santaShowPast: 'Tap to see',
    santaHide: 'Tap to hide',
    santaIs: { before: 'It’s', after: 'who gives you your present.' },
    santaIsPast: { before: 'It was', after: 'who gave you your present.' },
    all: 'See the whole draw',
    allHint: 'Who gives to whom, for all the participants',
    allHintPast: 'Who gave to whom, for all the participants',
    pageTitle: 'The whole draw',
    pageBody:
      'The draw was revealed on {date}. All participants see this gift list.',
    listTitle: {
      one: 'The draw · {count} participant',
      other: 'The draw · {count} participants',
    },
    you: 'you',
    givesTo: 'gives to {name}',
  },
  home: {
    header: {
      eyebrow: 'Secret Santa',
      noteLabel: 'The organizer’s note:',
      noteQuote: '“{note}”',
      inDays: { one: 'in {count} day', other: 'in {count} days' },
      date: '{label} · {day}',
      today: 'today',
      past: '{label} · it was on {day}',
    },
    steps: {
      label: 'Steps of the Secret Santa',
      invitation: 'Invitation',
      drawSoon: 'Draw · soon',
      answer: 'Draw outside the app',
      drawRevealed: 'Draw revealed',
      drawDone: 'Draw done',
      party: 'Big day',
    },
    groups: { give: 'Who I’m giving to', me: 'For me' },
    before: {
      title: 'The draw hasn’t happened yet',
      signName: '{name} will let you know',
      signTwo: '{a} and {b} will let you know',
      signMore: '{a} and {count} others will let you know',
      sign: {
        one: 'Your organizer will let you know',
        other: 'Your organizers will let you know',
      },
    },
    envelope: {
      open: 'Open my envelope',
      hint: 'Tap to open. Nobody else can see it.',
    },
    card: {
      budget: 'Budget: {budget}',
      wish: {
        title: 'What would please them',
        text: 'Their tastes and gift ideas',
      },
      putBack: 'Put it back in the envelope',
    },
    gift: {
      title: 'What would please me',
      none: 'Nothing written yet',
      draft: 'Draft: nobody can see it yet',
      mine: 'My tastes and my gift ideas',
      seenBy: {
        members: '{party} can see it',
        link: 'Anyone with the link can see it',
      },
    },
    palmares: { title: 'The leaderboard', text: 'Who guessed right?' },
    tiles: {
      game: {
        skipped: 'Sitting this one out',
        count: {
          one: '{count} out of {total} played',
          other: '{count} out of {total} played',
        },
        play: 'Make your guess',
        played: 'Guess made',
        waiting: 'Answer on the big day',
        palmares: 'The awards are waiting',
        answers: 'See the answers',
      },
    },
    journal: {
      title: 'The journal',
      text: 'Everything that happened',
      alerts: {
        one: '{count} alert since your last visit',
        other: '{count} alerts since your last visit',
      },
    },
  },
  reveal: {
    youGiveTo: 'You are giving a gift to',
    seeLink: 'See the link',
  },
  wishes: {
    openLink: 'Open the link of "{label}"',
  },
  journal: {
    title: 'Event journal',
    intro: 'All the members see this journal. It never says who gives to whom.',
    allEditions: 'All the Secret Santas',
    edition: 'Secret Santa',
    empty: 'All quiet. That’s a good sign.',
  },
  // The page of my Secret Santa without an account (ticket 223).
  welcome: {
    hi: 'Hi {name}!',
    notMe: {
      link: 'Not you?',
      title: 'This link is {name}’s',
      body: 'Everyone gets their own by email, so that no one sees anyone else’s draw. Don’t open the envelope, and ask {who} for your link.',
      warn: 'Tell {who}',
      itsMe: 'It’s me',
      done: 'Done: {who} got the message.',
    },
    invite: '{who} invites you to play the Secret Santa {group}, on {day}.',
    inviteNoDay: '{who} invites you to play the Secret Santa {group}.',
    whoStart: 'Your organizer',
    whoMid: 'your organizer',
    before: 'The draw has not been made yet: {sign}.',
    closed:
      'The draw is done: open the envelope to find out who you are giving a gift to.',
    elsewhere:
      '{who} said the draw was made outside the app, with slips of paper for example. Say who you drew, so that {whoMid} can run the Secret Santa from the app.',
    waiting: {
      one: 'Thanks for answering! We are still waiting for the answer of {count} person.',
      other:
        'Thanks for answering! We are still waiting for the answer of {count} people.',
    },
  },
  unlock: {
    title: 'Unlock even more with an account',
    app: 'Find your Secret Santas in the app, without digging for the link in your inbox',
    news: 'Get told when there is something new',
    list: 'Keep your gift list from one year to the next',
    create: 'Create your Secret Santas and gift lists, for every occasion',
  },
  invalid: { title: 'Oops, this link no longer works' },
  account: {
    title: 'Keep your Secret Santas in one place',
    bodyClaim:
      'Add this Secret Santa to your account to find it from your home page.',
    claim: 'Add to my account',
    added: 'Secret Santa added to your account',
  },
  answer: {
    card: {
      title: 'Who are you giving a gift to?',
      action: "Say who I'm giving to",
      secret: 'No one else will know, not even {name}.',
      secretOrganizers: {
        one: 'No one else will know, not even your organizer.',
        other: 'No one else will know, not even your organizers.',
      },
      noted: 'Got it: you’re giving a gift to',
      fix: 'Correct my answer',
    },
    choose: {
      title: 'Who are you giving a gift to?',
      description: 'The person you drew, on paper or in the other app.',
      search: 'Search a first name',
      results: {
        one: '{shown} name out of {total}',
        other: '{shown} names out of {total}',
      },
    },
    confirm: {
      title: 'You are giving a gift to {name}?',
      description:
        "Check carefully: it's the person you drew, on paper or in the other app.",
      note: {
        one: 'You can correct your answer until the organizer validates the draw. Nobody else sees it.',
        other:
          'You can correct your answer until the organizers validate the draw. Nobody else sees it.',
      },
      yes: "Yes, it's {name}",
      other: 'Choose someone else',
    },
    saved: 'Got it',
  },
  game: {
    titleSanta: 'Who’s my Santa?',
    titleAll: 'Who gives to whom?',
    introSanta: 'One guess, which you can change until {end}.',
    introAll: 'Who gives to whom? As many guesses as you like, until {end}.',
    closedSince: 'The guesses have been closed since {end}.',
    whoGivesMeCaps: "Who's giving you a gift?",
    whoGivesMe: "Who's giving you a gift?",
    whoGivesMeShort: 'Who gives to you?',
    whoGivesTo: 'Who gives to {name}?',
    myGuess: 'My guess',
    surprise: 'A surprise awaits everyone on the big day.',
    surpriseMore: 'The more of you play, the better it will be.',
    challenge: {
      one: 'Last year, {count} person out of {total} guessed their Secret Santa. Beat that.',
      other:
        'Last year, {count} people out of {total} guessed their Secret Santa. Beat that.',
    },
    challengeNeutral: {
      one: 'Last year, {count} person out of {total} guessed who was giving to them. Beat that.',
      other:
        'Last year, {count} people out of {total} guessed who was giving to them. Beat that.',
    },
    challengeNone: 'Last year, nobody guessed their Secret Santa. Beat that.',
    challengeNoneNeutral:
      'Last year, nobody guessed who was giving to them. Beat that.',
    skip: 'I’ll sit this one out',
    skippedTitle: 'You’re sitting this one out',
    skippedBody:
      'We won’t remind you of the game. You’ll still see the surprise on the big day.',
    unskip: 'Actually, I’ll play',
    unskipUntil: 'Possible until {end}.',
    skipConfirm: 'Sit this one out?',
    skipConfirmBody:
      'We won’t remind you of the game again. You can come back until {end}.',
    skipCancel: 'Actually, no',
    progress: {
      one: '{count} guess out of {total}.',
      other: '{count} guesses out of {total}.',
    },
    progressLeft: {
      one: 'One more and you’ll have done the round: the surprise on the big day will be all the better.',
      other:
        '{n} more and you’ll have done the round: the surprise on the big day will be all the better.',
    },
    progressDone:
      'You’ve done the round: the surprise on the big day will be all the better.',
    makeGuess: 'Make my guess',
    changeMind: 'Change my mind',
    secret: 'Nobody sees your guess before the big day.',
    mySanta: 'My Secret Santa',
    mySantaNeutral: 'Who gives to me',
    others: 'The others',
    mine: 'My guesses',
    choose: '+ Choose',
    changeFor: 'Change the guess for {name}',
    me: 'Me',
    you: 'you',
    noGuess: 'No guess',
    count: {
      one: '{count} guess. Nobody sees it before the big day.',
      other: '{count} guesses. Nobody sees them before the big day.',
    },
    canChange: 'You can change your mind.',
    oneGift: 'A person gives only one gift.',
    movedFrom: 'Your guess for {name}: choosing it moves it here',
    movedFromMe: 'Your guess for you: choosing it moves it here',
    clear: 'Delete this guess',
    atParty: 'Answer on the big day',
    atPartyBody: {
      one: 'The answers come when your organizer reveals the draw. With a surprise.',
      other:
        'The answers come when your organizers reveal the draw. With a surprise.',
    },
    answersTitle: 'The answers',
    answersWaiting: 'The draw is revealed. The answers are waiting for you.',
    answersSeen: 'The draw is revealed. Here is what your guesses were worth.',
    discover: 'Discover the awards',
    rewatch: 'Watch the awards again',
    palmaresHint: 'Your Secret Santa, the detective, the best hidden…',
    palmaresHintNeutral: 'Who gives to you, the detective, the best hidden…',
    palmaresHintSmall: 'Your Secret Santa, unmasked at last',
    palmaresHintSmallNeutral: 'Who gives to you, unmasked at last',
    mineScore: {
      one: 'My guesses · {right} right out of {count}',
      other: 'My guesses · {right} right out of {count}',
    },
    mySantaWas: 'Your Secret Santa: {name}',
    mySantaWasNeutral: 'Who gives to you: {name}',
    theirSantaWas: "{name}'s: {giver}",
    right: 'Well spotted',
    youSaid: 'You said {name}',
    awards: {
      crowd: '{count} people tied',
      unmasked: {
        title: 'Unmasked',
        titleMany: 'Unmasked',
        body: 'Guessed their Secret Santa.',
        bodyNeutral: 'Guessed who was giving to them.',
        bodyMany: 'They guessed their Secret Santa.',
        bodyManyNeutral: 'They guessed who was giving to them.',
        share: '{n} out of {m}',
        crowdOf: 'people out of {total}',
        shareBody: 'guessed their Secret Santa.',
        shareBodyNeutral: 'guessed who was giving to them.',
        all: 'The Santas couldn’t hide a thing.',
        allNeutral: 'Nobody could hide a thing.',
        most: 'A great year for detectives.',
      },
      detective: {
        title: 'The detective',
        titleMany: 'The detectives',
        body: '{right} right guesses out of {made}.',
        bodyAlone: {
          one: '{right} right guesses out of {made}, one that nobody else found.',
          other:
            '{right} right guesses out of {made}, {n} that nobody else found.',
        },
        bodyMany: '{right} right guesses out of {made} each.',
      },
      flawless: {
        title: 'Flawless',
        titleMany: 'Flawless',
        body: '{N} guesses, {n} right. Nothing to add.',
        bodyMany: '{N} guesses each, all right. Nothing to add.',
      },
      transparent: {
        title: 'The most transparent',
        titleMany: 'The most transparent',
        body: '{N} people out of {m} unmasked them. Keeping a secret isn’t easy.',
        bodyMany:
          '{N} people out of {m} unmasked each of them. Keeping a secret isn’t easy.',
      },
      hidden: {
        title: 'The best hidden',
        titleMany: 'The best hidden',
        none: '{N} people looked for them, none found them. A masterpiece.',
        one: '{N} people looked for them, only one found them.',
        some: '{N} people looked for them, only {f} found them.',
        manyNone:
          '{N} people looked for each of them, none found them. A masterpiece.',
        manySome: '{N} people looked for each of them, few found them.',
      },
      rumour: {
        title: 'The rumour',
        titleMany: 'The rumour',
        claim: '{giver} gave\nto {recipient}?',
        body: '{N} of you were sure of it. It was wrong.',
      },
      suspect: {
        title: 'The ideal suspect',
        titleMany: 'The ideal suspects',
        never: 'Named {count} times as Secret Santa. Wrongly, every time.',
        neverNeutral: 'Named {count} times, wrongly. Every time.',
        body: 'Named wrongly {count} times as Secret Santa.',
        bodyNeutral: 'Named {count} times, wrongly.',
        bodyMany: 'Each named wrongly {count} times as Secret Santa.',
        bodyManyNeutral: 'Each named {count} times, wrongly.',
      },
      twins: {
        title: 'The twins',
        titleMany: 'The twins',
        noError: '{N} identical guesses out of {m}. Did you plan this?',
        oneError:
          '{N} identical guesses out of {m}, one of them wrong. Did you plan this?',
        errors:
          '{N} identical guesses out of {m}, {e} of them wrong. Did you plan this?',
      },
      triplets: {
        title: 'The triplets',
        titleMany: 'The triplets',
        body: 'The same guesses, the three of you. There was whispering.',
      },
      lastMinute: {
        title: 'Down to the wire',
        titleMany: 'Down to the wire',
        last: 'Decided in the very last minute of the guesses.',
        body: {
          one: 'Decided one minute before the guesses ended.',
          other: 'Decided {n} minutes before the guesses ended.',
        },
      },
      weathervane: {
        title: 'The weathervane',
        titleMany: 'The weathervanes',
        body: 'Changed their mind {n} times before deciding.',
        bodyMany: 'Each changed their mind {n} times before deciding.',
      },
      group: {
        title: 'All of you',
        titleMany: 'All of you',
        score: '{right} out of {total}',
        scoreLabel: 'right guesses',
        better: 'By chance, you would have had {chance}. Not bad at all.',
        same: 'By chance, you would have had {chance}. Chance would have done as well.',
        worse:
          'By chance, you would have had {chance}. The Santas were well hidden.',
        worseNeutral:
          'By chance, you would have had {chance}. Everyone was well hidden.',
      },
      closeCall: {
        title: 'So close',
        big: 'Almost!',
        body: 'You had found {name}’s Secret Santa… then you changed your mind. Your instinct was right.',
        bodyNeutral:
          'You had found who was giving to {name}… then you changed your mind. Your instinct was right.',
        bodyMe:
          'You had found your Secret Santa… then you changed your mind. Your instinct was right.',
        bodyMeNeutral:
          'You had found who was giving to you… then you changed your mind. Your instinct was right.',
      },
    },
    story: {
      header: 'The awards · {label}',
      progress: 'Screen {index} of {count}',
      close: 'Close',
      openingEyebrow: 'The answers are here',
      openingTitle: 'Who gave\nto whom?',
      openingBody:
        "{players} players, {guesses} guesses. Let's see what they were worth.",
      mySanta: 'Your Secret Santa',
      mySantaNeutral: 'Who gives to you',
      youSaid: 'You said\n{name}…',
      noGuess: 'And your Secret Santa was…',
      noGuessNeutral: 'And the one giving to you was…',
      soWell: 'So, well spotted?',
      right: 'It was\n{name} indeed!',
      was: 'It was {name}.',
      rightBody:
        "Unmasked. You're one of the {count} out of {total} who guessed.",
      rightSmall: {
        alone: 'Unmasked. Nobody else played, and you got it right.',
        two: 'Unmasked. Two of you played, and you got it right.',
        three: 'Unmasked. Three of you played, and you got it right.',
      },
      wrongBody: 'Missed: you said {name}.',
      noGuessBody: 'You hadn’t made a guess. Next year?',
      noGuessBodyOnce: 'You hadn’t made a guess.',
      endEyebrow: "That's all for this year",
      endEyebrowOnce: "That's all",
      endTitle: 'Merry Christmas,\n{name}',
      endTitleAlone: 'Merry Christmas!',
      endTitleNeutral: 'Thanks for playing,\n{name}',
      endTitleAloneNeutral: 'Thanks, everyone!',
      allResults: 'See every result',
      again: 'Watch again from the start',
      tapNext: 'Tap to continue',
    },
  },
} satisfies Dict<typeof fr>;
