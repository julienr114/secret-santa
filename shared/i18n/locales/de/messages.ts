import type fr from '../fr/messages';
import type { Dict } from '../../types';

export default {
  invitation: {
    greeting: 'Hallo {firstName}! 🎁',
    body: 'Du bist dabei: das Wichteln von {groupName} ({editionLabel}).',
    cta: 'Öffne deinen Link und schreib deine Wunschliste:',
    subject: 'Dein Link, {firstName}',
  },
  drawn: {
    greeting:
      '{firstName}, beim Wichteln von {groupName} sind die Lose gezogen! 🎁',
    cta: 'Öffne deinen Link, um zu erfahren, wen du beschenkst:',
    subject: 'Dein Umschlag wartet',
  },
  reminder: {
    greeting:
      '{firstName}, dein Umschlag beim Wichteln von {groupName} setzt Staub an. Mach ihn schnell auf!',
    cta: 'Dein Link:',
    subject: '{firstName}, dein Umschlag wartet immer noch',
  },
  redraw: {
    greeting:
      '{firstName}, beim Wichteln von {groupName} werden die Karten neu gemischt. Es gab eine neue Auslosung: vergiss die alte.',
    cta: 'Dein Link bleibt derselbe:',
    subject: '{firstName}, die Karten werden neu gemischt, neue Auslosung',
  },
  answerRequest: {
    greeting: 'Hallo {firstName}! 🎁',
    body: 'Die Auslosung beim Wichteln von {groupName} ({editionLabel}) ist schon gemacht, außerhalb der App. Für alles Weitere treffen wir uns in der App.',
    how: 'So geht’s: Auf deiner Seite sagst du, wen du beschenkst. Deine Antwort bleibt geheim, niemand sonst sieht sie.',
    hints:
      'Du kannst schon jetzt deine Wunschliste für die Person schreiben, die dich beschenkt. Sobald alle geantwortet haben, liest jeder die Wunschliste der Person, die er beschenkt: Fehlt eine einzige Antwort, bleiben die Wunschlisten zu.',
    game: '🔍 Und zum Spaß: Rate den Wichtel, ein Tippspiel, bei dem jeder rät, wer ihn beschenkt. Antwort am großen Tag!',
    cta: 'Dein persönlicher Link, zum Antworten:',
    subject: 'Wen beschenkst du, {firstName}?',
  },
  answerReminder: {
    greeting:
      '{firstName}, beim Wichteln von {groupName} fehlt nur noch deine Antwort! 🎁',
    cta: 'Sag, wen du beschenkst: Sobald alle geantwortet haben, sieht jeder die Wunschliste seiner Person.',
    subject: 'Wir warten auf deine Antwort, {firstName}',
  },
  answerCheck: {
    greeting: '{firstName}, kannst du deine Antwort prüfen? 🎁',
    body: 'Beim Wichteln von {groupName} hat sich ein Knoten gebildet: zwei Antworten passen nicht zusammen.',
    cta: 'Prüfe, wen du beschenkst, und korrigiere es bei Bedarf:',
    subject: 'Kannst du deine Antwort prüfen, {firstName}?',
  },
  guessLine:
    '🔍 Rate den Wichtel, das Tippspiel zum Wichteln: Wer beschenkt dich? Deine Tipps bis {guessEnd}.',
  guessReminder: {
    greeting: 'Hallo {firstName}! 🔍',
    body: 'Beim Wichteln von {groupName} ({editionLabel}) spielen wir Rate den Wichtel, ein kleines Tippspiel.',
    howSanta:
      'So geht’s: Du versuchst zu erraten, wer dich beschenkt. Ein einziger Tipp, den du bis {guessEnd} ändern kannst.',
    howAll:
      'So geht’s: Du versuchst zu erraten, wer wen beschenkt, angefangen bei deinem eigenen Wichtel. So viele Tipps, wie du willst, bis {guessEnd}.',
    howAllNeutral:
      'So geht’s: Du versuchst zu erraten, wer wen beschenkt, angefangen damit, wer dich beschenkt. So viele Tipps, wie du willst, bis {guessEnd}.',
    secret:
      'Niemand sieht deine Tipps vor dem großen Tag. Die Antworten kommen, wenn die Auslosung aufgedeckt wird, mit einer Überraschung für alle Mitglieder: Je mehr von euch spielen, desto schöner wird sie.',
    cta: 'Dein Link, zum Spielen:',
    subject: 'Rate, wer dich beschenkt, {firstName}',
  },
  guessAuto: {
    subject: 'Nur noch {days} Tage, um zu erraten, wer dich beschenkt',
    greeting: 'Hallo {firstName},',
    body: {
      one: 'Beim Wichteln von {groupName} ({editionLabel}) spielen wir Rate den Wichtel: raten, wer wen beschenkt. {count} von {total} Personen hat schon getippt. Und du: Wer beschenkt dich?',
      other:
        'Beim Wichteln von {groupName} ({editionLabel}) spielen wir Rate den Wichtel: raten, wer wen beschenkt. {count} von {total} Personen haben schon getippt. Und du: Wer beschenkt dich?',
    },
    nobody:
      'Beim Wichteln von {groupName} ({editionLabel}) spielen wir Rate den Wichtel: raten, wer wen beschenkt. Noch niemand hat getippt. Und du: Wer beschenkt dich?',
    until:
      'Du hast Zeit bis {guessEnd}. Antwort am großen Tag, mit einer Überraschung.',
    cta: 'Meinen Tipp abgeben',
    skipBefore: 'Keine Lust zu spielen? ',
    skip: 'Ich setze aus',
    skipAfter: ', und wir erinnern dich nicht mehr.',
    once: 'Das ist die einzige automatische Erinnerung, die du bekommst.',
    signature: 'Das Wichteln von {groupName}',
  },
  guessMore: {
    subject: 'Noch ein paar Tipps vor dem Ende?',
    greeting: 'Hallo {firstName},',
    body: 'Du hast bei Rate den Wichtel, dem Spiel zum Wichteln von {groupName} ({editionLabel}), deinen Tipp zu deinem Wichtel abgegeben. Gut gemacht.',
    bodyNeutral:
      'Du hast bei Rate den Wichtel, dem Spiel zum Wichteln von {groupName} ({editionLabel}), getippt, wer dich beschenkt. Gut gemacht.',
    more: 'Dir bleiben {days} Tage, um auch zu erraten, wer die anderen beschenkt. Je mehr Tipps, desto schöner die Überraschung am großen Tag.',
    cta: 'Weiter tippen',
  },
  guessPoint: {
    subject: {
      one: '{count} Person hat bei Rate den Wichtel noch nicht gespielt',
      other: '{count} Personen haben bei Rate den Wichtel noch nicht gespielt',
    },
    greeting: 'Hallo {firstName},',
    body: 'Für {editionLabel} ({groupName}) haben {played} von {total} Personen getippt.',
    missing: {
      one: '{names} hat noch nicht gespielt;',
      other: '{names} haben noch nicht gespielt;',
    },
    noEmail: {
      one: '{noEmail} hat keine E-Mail-Adresse.',
      other: '{noEmail} haben keine E-Mail-Adresse.',
    },
    closes: 'Die Tipps schließen am {guessEnd}, in {days} Tagen.',
    auto: {
      one: 'Morgen geht eine automatische Erinnerung an alle mit Adresse.',
      other:
        'In {count} Tagen geht eine automatische Erinnerung an alle mit Adresse.',
    },
    cta: 'Jetzt erinnern',
    off: 'Du kannst diese E-Mails in den Einstellungen des Spiels abschalten.',
    signature: 'Under the Tree, die App für euer Wichteln',
  },
  guessEnd: {
    subject: 'Die Tipps bei Rate den Wichtel sind geschlossen',
    greeting: 'Hallo {firstName},',
    body: {
      one: 'Für {editionLabel} ({groupName}) hat {count} von {total} Personen gespielt. Die Siegerehrung ist bereit: Sie startet, sobald du die Auslosung aufdeckst.',
      other:
        'Für {editionLabel} ({groupName}) haben {count} von {total} Personen gespielt. Die Siegerehrung ist bereit: Sie startet, sobald du die Auslosung aufdeckst.',
    },
    cta: 'Die Auslosung aufdecken',
    alone:
      'Wenn du es nicht tust, wird sie morgen um {time} von selbst aufgedeckt.',
    off: 'Du kannst diese E-Mails in den Einstellungen des Spiels abschalten.',
    signature: 'Under the Tree, die App für euer Wichteln',
  },
  guessResults: {
    subject: 'Die Siegerehrung von Rate den Wichtel ist da',
    greeting: 'Hallo {firstName},',
    body: 'Die Auslosung beim Wichteln von {groupName} ({editionLabel}) ist aufgedeckt, und Rate den Wichtel, das Tippspiel, hat seine Siegerehrung. Endlich erfährst du, wer dich beschenkt hat und wer es erraten hatte.',
    giftFirst:
      'Wenn du dein Geschenk noch nicht geöffnet hast, mach das zuerst.',
    cta: 'Die Siegerehrung entdecken',
    once: 'Du bekommst diese Nachricht nur einmal.',
    signature: 'Das Wichteln von {groupName}',
  },
  subject: {
    event: '{event}: {text}',
    santa: '{event} ({santa}): {text}',
  },
  budget: 'Budget: {budget}.',
  eventDate: 'Wir sehen uns am {eventDate}.',
  email: {
    signatureFrom: '{sender}, fürs Wichteln von {groupName}',
    personal: 'Dieser Link gehört nur dir: leite ihn nicht weiter.',
    signature: 'Das Wichteln von {groupName}',
  },
} satisfies Dict<typeof fr>;
