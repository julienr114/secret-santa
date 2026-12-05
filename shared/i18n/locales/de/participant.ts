import type fr from '../fr/participant';
import type { Dict } from '../../types';

export default {
  myList: {
    emptyTitle: 'Was mir Freude macht',
    emptyText: 'Wer dich zieht, sieht es. Sonst niemand.',
    tastesTitle: 'Sagen, was ich mag',
    tastesText: 'Drei Fragen, eine Minute',
    ideaPlaceholder: 'Eine Geschenkidee …',
    ideaHint: 'Ein Link, eine Größe, eine Farbe: alles hilft',
    ideaLabel: 'Eine Geschenkidee',
    add: 'Hinzufügen',
    accountNote:
      'Mit deiner Adresse {email} wird ein Konto erstellt, damit du deine Wunschliste wiederfindest.',
    title: 'Deine E-Mail-Adresse, um deine Wunschliste zu schreiben',
    label: 'Deine E-Mail-Adresse',
    placeholder: 'vorname@beispiel.de',
    submit: 'Bestätigen',
    confirm: 'Du bekommst einen Link, um sie zu bestätigen.',
    sent: 'Link an {email} gesendet: Öffne ihn, um deine Wunschliste zu schreiben. Schau auch im Spam nach.',
  },
  revealed: {
    bannerTitle: 'Die Auslosung ist kein Geheimnis mehr.',
    bannerBy:
      '{name} hat sie am {date} aufgedeckt: Alle sehen, wer wen beschenkt.',
    bannerOrganizer: {
      one: 'Dein Organisator hat sie am {date} aufgedeckt: Alle sehen, wer wen beschenkt.',
      other:
        'Einer deiner Organisatoren hat sie am {date} aufgedeckt: Alle sehen, wer wen beschenkt.',
    },
    bannerMe:
      'Du hast sie am {date} aufgedeckt: Alle sehen, wer wen beschenkt.',
    journal: 'Im Protokoll ansehen',
    santaTitle: 'Wer beschenkt mich?',
    santaTitlePast: 'Wer hat mich beschenkt?',
    santaShow: 'Tippe, um es zu sehen, oder bewahre die Überraschung',
    santaShowPast: 'Tippe, um es zu sehen',
    santaHide: 'Tippe, um es zu verbergen',
    santaIs: { before: 'Dein Geschenk kommt von', after: '.' },
    santaIsPast: { before: 'Dein Geschenk kam von', after: '.' },
    all: 'Die ganze Auslosung ansehen',
    allHint: 'Wer wen beschenkt, für alle Teilnehmenden',
    allHintPast: 'Wer wen beschenkt hat, für alle Teilnehmenden',
    pageTitle: 'Die ganze Auslosung',
    pageBody:
      'Die Auslosung wurde am {date} aufgedeckt. Alle Teilnehmenden sehen diese Wunschliste.',
    listTitle: {
      one: 'Die Auslosung · {count} Teilnehmende',
      other: 'Die Auslosung · {count} Teilnehmende',
    },
    you: 'du',
    givesTo: 'beschenkt {name}',
  },
  home: {
    header: {
      eyebrow: 'Secret Santa',
      noteLabel: 'Nachricht vom Organisator:',
      noteQuote: '„{note}“',
      inDays: { one: 'in {count} Tag', other: 'in {count} Tagen' },
      date: '{label} · {day}',
      today: 'heute',
      past: '{label} · war am {day}',
    },
    steps: {
      label: 'Schritte des Secret Santa',
      invitation: 'Einladung',
      drawSoon: 'Auslosung · bald',
      answer: 'Auslosung außerhalb der App',
      drawRevealed: 'Auslosung aufgedeckt',
      drawDone: 'Auslosung erfolgt',
      party: 'Der große Tag',
    },
    groups: { give: 'Wen ich beschenke', me: 'Für mich' },
    before: {
      title: 'Die Auslosung hat noch nicht stattgefunden',
      signName: '{name} meldet sich bei dir',
      signTwo: '{a} und {b} melden sich bei dir',
      signMore: '{a} und {count} weitere melden sich bei dir',
      sign: {
        one: 'Dein Organisator meldet sich bei dir',
        other: 'Deine Organisatoren melden sich bei dir',
      },
    },
    envelope: {
      open: 'Meinen Umschlag öffnen',
      hint: 'Tippen zum Öffnen. Niemand sonst sieht ihn.',
    },
    card: {
      budget: 'Budget: {budget}',
      wish: {
        title: 'Was der Person gefallen würde',
        text: 'Vorlieben und Geschenkideen',
      },
      putBack: 'Zurück in den Umschlag',
    },
    gift: {
      title: 'Was mir gefallen würde',
      none: 'Noch nichts geschrieben',
      draft: 'Entwurf: noch sieht ihn niemand',
      mine: 'Meine Vorlieben und meine Geschenkideen',
      seenBy: {
        members: '{party} sieht es',
        link: 'Wer den Link hat, sieht es',
      },
    },
    palmares: { title: 'Die Rangliste', text: 'Wer hat richtig geraten?' },
    tiles: {
      game: {
        skipped: 'Du setzt aus',
        count: {
          one: '{count} von {total} hat gespielt',
          other: '{count} von {total} haben gespielt',
        },
        play: 'Gib deinen Tipp ab',
        played: 'Tipp abgegeben',
        waiting: 'Antwort am großen Tag',
        palmares: 'Die Siegerehrung wartet',
        answers: 'Die Antworten ansehen',
      },
    },
    journal: {
      title: 'Das Journal',
      text: 'Alles, was passiert ist',
      alerts: {
        one: '{count} Hinweis seit deinem letzten Besuch',
        other: '{count} Hinweise seit deinem letzten Besuch',
      },
    },
  },
  reveal: {
    youGiveTo: 'Du beschenkst',
    seeLink: 'Link ansehen',
  },
  wishes: {
    openLink: 'Link von „{label}“ öffnen',
  },
  journal: {
    title: 'Protokoll des Events',
    intro:
      'Alle Mitglieder sehen dieses Protokoll. Es verrät nie, wer wen beschenkt.',
    allEditions: 'Alle Wichteln',
    edition: 'Wichteln',
    empty: 'Alles ruhig. Ein gutes Zeichen.',
  },
  // The page of my Secret Santa without an account (ticket 223).
  welcome: {
    hi: 'Hallo {name}!',
    notMe: {
      link: 'Nicht du?',
      title: 'Dieser Link gehört {name}',
      body: 'Jeder bekommt seinen eigenen per E-Mail, damit niemand die Auslosung eines anderen sieht. Öffne den Umschlag nicht: {who} schickt dir deinen Link gern noch einmal.',
      warn: 'Melden: {who} erfährt es',
      itsMe: 'Das bin ich',
      done: 'Erledigt: {who} hat die Nachricht bekommen.',
    },
    invite:
      '{who} lädt dich ein, beim Secret Santa {group} mitzuspielen, am {day}',
    inviteNoDay: '{who} lädt dich ein, beim Secret Santa {group} mitzuspielen.',
    whoStart: 'Dein Organisator',
    whoMid: 'dein Organisator',
    before: 'Die Auslosung ist noch nicht gemacht: {sign}.',
    closed:
      'Die Auslosung ist gemacht: Öffne den Umschlag, um zu erfahren, wen du beschenkst.',
    elsewhere:
      '{who} hat angegeben, dass die Auslosung außerhalb der App stattfand, zum Beispiel mit Zetteln. Sag, wen du gezogen hast, damit {whoMid} das Secret Santa aus der App verwalten kann.',
    waiting: {
      one: 'Danke für deine Antwort! Wir warten noch auf die Antwort von {count} Person.',
      other:
        'Danke für deine Antwort! Wir warten noch auf die Antwort von {count} Personen.',
    },
  },
  unlock: {
    title: 'Mit einem Konto noch mehr freischalten',
    app: 'Deine Secret Santas in der App finden, ohne den Link im Posteingang zu suchen',
    news: 'Erfahren, wenn es etwas Neues gibt',
    list: 'Deine Wunschliste von einem Jahr zum nächsten behalten',
    create: 'Eigene Secret Santas und Wunschlisten für jeden Anlass erstellen',
  },
  invalid: { title: 'Hoppla, dieser Link funktioniert nicht mehr' },
  account: {
    title: 'Behalte deine Wichteln an einem Ort',
    bodyClaim:
      'Füge dieses Wichteln deinem Konto hinzu, um es auf deiner Startseite zu finden.',
    claim: 'Zu meinem Konto hinzufügen',
    added: 'Wichteln zu deinem Konto hinzugefügt',
  },
  answer: {
    card: {
      title: 'Wen beschenkst du?',
      action: 'Sagen, wen ich beschenke',
      secret: 'Niemand sonst erfährt es, nicht einmal {name}.',
      secretOrganizers: {
        one: 'Niemand sonst erfährt es, nicht einmal dein Organisator.',
        other: 'Niemand sonst erfährt es, nicht einmal deine Organisatoren.',
      },
      noted: 'Ist notiert: Du beschenkst',
      fix: 'Meine Antwort korrigieren',
    },
    choose: {
      title: 'Wen beschenkst du?',
      description:
        'Die Person, die du gezogen hast, auf Papier oder in der anderen App.',
      search: 'Einen Vornamen suchen',
      results: {
        one: '{shown} Vorname von {total}',
        other: '{shown} Vornamen von {total}',
      },
    },
    confirm: {
      title: 'Du beschenkst {name}?',
      description:
        'Prüf es gut: Es ist die Person, die du gezogen hast, auf Papier oder in der anderen App.',
      note: {
        one: 'Du kannst deine Antwort korrigieren, bis der Organisator die Auslosung bestätigt. Niemand sonst sieht sie.',
        other:
          'Du kannst deine Antwort korrigieren, bis die Organisatoren die Auslosung bestätigen. Niemand sonst sieht sie.',
      },
      yes: 'Ja, es ist {name}',
      other: 'Jemand anderen wählen',
    },
    saved: 'Ist notiert',
  },
  game: {
    titleSanta: 'Wer wichtelt für mich?',
    titleAll: 'Wer wichtelt für wen?',
    introSanta: 'Ein einziger Tipp, den du bis {end} ändern kannst.',
    introAll: 'Wer beschenkt wen? So viele Tipps, wie du willst, bis {end}.',
    closedSince: 'Die Tipps sind seit {end} geschlossen.',
    whoGivesMeCaps: 'Wer beschenkt dich?',
    whoGivesMe: 'Wer beschenkt dich?',
    whoGivesMeShort: 'Wer beschenkt dich?',
    whoGivesTo: 'Wer beschenkt {name}?',
    myGuess: 'Mein Tipp',
    surprise: 'Am großen Tag wartet eine Überraschung auf alle.',
    surpriseMore: 'Je mehr von euch spielen, desto schöner wird sie.',
    challenge: {
      one: 'Letztes Jahr hat {count} von {total} Personen den eigenen Wichtel erraten. Zu schlagen.',
      other:
        'Letztes Jahr haben {count} von {total} Personen ihren Wichtel erraten. Zu schlagen.',
    },
    challengeNeutral: {
      one: 'Letztes Jahr hat {count} von {total} Personen erraten, von wem das eigene Geschenk kam. Zu schlagen.',
      other:
        'Letztes Jahr haben {count} von {total} Personen erraten, von wem das eigene Geschenk kam. Zu schlagen.',
    },
    challengeNone:
      'Letztes Jahr hat niemand den eigenen Wichtel erraten. Zu schlagen.',
    challengeNoneNeutral:
      'Letztes Jahr hat niemand erraten, von wem das eigene Geschenk kam. Zu schlagen.',
    skip: 'Ich setze aus',
    skippedTitle: 'Du setzt aus',
    skippedBody:
      'Wir erinnern dich nicht an das Spiel. Die Überraschung siehst du am großen Tag trotzdem.',
    unskip: 'Doch, ich spiele',
    unskipUntil: 'Möglich bis {end}.',
    skipConfirm: 'Aussetzen?',
    skipConfirmBody:
      'Wir erinnern dich nicht mehr an das Spiel. Du kannst bis {end} zurückkommen.',
    skipCancel: 'Doch nicht',
    progress: {
      one: '{count} Tipp von {total}.',
      other: '{count} Tipps von {total}.',
    },
    progressLeft: {
      one: 'Noch einer, und du hast die Runde gemacht: Die Überraschung am großen Tag wird umso schöner.',
      other:
        'Noch {n}, und du hast die Runde gemacht: Die Überraschung am großen Tag wird umso schöner.',
    },
    progressDone:
      'Du hast die Runde gemacht: Die Überraschung am großen Tag wird umso schöner.',
    makeGuess: 'Meinen Tipp abgeben',
    changeMind: 'Meine Meinung ändern',
    secret: 'Niemand sieht deinen Tipp vor dem großen Tag.',
    mySanta: 'Mein Wichtel',
    mySantaNeutral: 'Wer mich beschenkt',
    others: 'Die anderen',
    mine: 'Meine Tipps',
    choose: '+ Wählen',
    changeFor: 'Den Tipp für {name} ändern',
    me: 'Ich',
    you: 'dich',
    noGuess: 'Kein Tipp',
    count: {
      one: '{count} Tipp. Niemand sieht ihn vor dem großen Tag.',
      other: '{count} Tipps. Niemand sieht sie vor dem großen Tag.',
    },
    canChange: 'Du kannst deine Meinung ändern.',
    oneGift: 'Eine Person macht nur ein Geschenk.',
    movedFrom: 'Dein Tipp für {name}: Ihn zu wählen verschiebt ihn hierher',
    movedFromMe: 'Dein Tipp für dich: Ihn zu wählen verschiebt ihn hierher',
    clear: 'Diesen Tipp löschen',
    atParty: 'Antwort am großen Tag',
    atPartyBody: {
      one: 'Die Antworten kommen, wenn dein Organisator die Auslosung aufdeckt. Mit einer Überraschung.',
      other:
        'Die Antworten kommen, wenn deine Organisatoren die Auslosung aufdecken. Mit einer Überraschung.',
    },
    answersTitle: 'Die Antworten',
    answersWaiting:
      'Die Auslosung ist aufgedeckt. Die Antworten warten auf dich.',
    answersSeen: 'Die Auslosung ist aufgedeckt. Das waren deine Tipps wert.',
    discover: 'Die Siegerehrung entdecken',
    rewatch: 'Die Siegerehrung noch einmal ansehen',
    palmaresHint: 'Dein Wichtel, der Detektiv, die am besten Versteckten…',
    palmaresHintNeutral:
      'Wer dich beschenkt, der Detektiv, die am besten Versteckten…',
    palmaresHintSmall: 'Dein Wichtel, endlich enttarnt',
    palmaresHintSmallNeutral: 'Wer dich beschenkt, endlich enttarnt',
    mineScore: {
      one: 'Meine Tipps · {right} richtig von {count}',
      other: 'Meine Tipps · {right} richtig von {count}',
    },
    mySantaWas: 'Dein Wichtel: {name}',
    mySantaWasNeutral: 'Wer dich beschenkt: {name}',
    theirSantaWas: 'Der von {name}: {giver}',
    right: 'Gut erkannt',
    youSaid: 'Du sagtest {name}',
    awards: {
      crowd: '{count} Personen gleichauf',
      unmasked: {
        title: 'Enttarnt',
        titleMany: 'Enttarnt',
        body: 'Hat den eigenen Wichtel erraten.',
        bodyNeutral: 'Hat erraten, von wem das eigene Geschenk kam.',
        bodyMany: 'Sie haben ihren Wichtel erraten.',
        bodyManyNeutral: 'Sie haben erraten, von wem ihr Geschenk kam.',
        share: '{n} von {m}',
        crowdOf: 'Personen von {total}',
        shareBody: 'haben ihren Wichtel erraten.',
        shareBodyNeutral: 'haben erraten, von wem ihr Geschenk kam.',
        all: 'Die Wichtel konnten nichts verbergen.',
        allNeutral: 'Niemand konnte etwas verbergen.',
        most: 'Ein gutes Jahr für Detektive.',
      },
      detective: {
        title: 'Der Detektiv',
        titleMany: 'Die Detektive',
        body: '{right} richtige Tipps von {made}.',
        bodyAlone: {
          one: '{right} richtige Tipps von {made}, davon einer, den sonst niemand gefunden hat.',
          other:
            '{right} richtige Tipps von {made}, davon {n}, die sonst niemand gefunden hat.',
        },
        bodyMany: 'Je {right} richtige Tipps von {made}.',
      },
      flawless: {
        title: 'Fehlerfrei',
        titleMany: 'Fehlerfrei',
        body: '{N} Tipps, {n} richtig. Nichts zu meckern.',
        bodyMany: '{N} Tipps pro Person, alle richtig. Nichts zu meckern.',
      },
      transparent: {
        title: 'Der Durchschaubarste',
        titleMany: 'Die Durchschaubarsten',
        body: '{N} von {m} Personen haben ihn enttarnt. Ein Geheimnis zu wahren ist nicht leicht.',
        bodyMany:
          '{N} von {m} Personen haben jeden von ihnen enttarnt. Ein Geheimnis zu wahren ist nicht leicht.',
      },
      hidden: {
        title: 'Der am besten Versteckte',
        titleMany: 'Die am besten Versteckten',
        none: '{N} Personen haben ihn gesucht, keine hat ihn gefunden. Große Kunst.',
        one: '{N} Personen haben ihn gesucht, nur eine hat ihn gefunden.',
        some: '{N} Personen haben ihn gesucht, nur {f} haben ihn gefunden.',
        manyNone:
          '{N} Personen haben jeden von ihnen gesucht, keine hat sie gefunden. Große Kunst.',
        manySome:
          '{N} Personen haben jeden von ihnen gesucht, wenige haben sie gefunden.',
      },
      rumour: {
        title: 'Das Gerücht',
        titleMany: 'Das Gerücht',
        claim: '{giver} beschenkte\n{recipient}?',
        body: '{N} von euch waren sich sicher. Es war falsch.',
      },
      suspect: {
        title: 'Der ideale Verdächtige',
        titleMany: 'Die idealen Verdächtigen',
        never: '{count}-mal als Wichtel genannt. Jedes Mal zu Unrecht.',
        neverNeutral: '{count}-mal genannt. Jedes Mal zu Unrecht.',
        body: '{count}-mal zu Unrecht als Wichtel genannt.',
        bodyNeutral: '{count}-mal zu Unrecht genannt.',
        bodyMany: 'Je {count}-mal zu Unrecht als Wichtel genannt.',
        bodyManyNeutral: 'Je {count}-mal zu Unrecht genannt.',
      },
      twins: {
        title: 'Die Zwillinge',
        titleMany: 'Die Zwillinge',
        noError: '{N} gleiche Tipps von {m}. Habt ihr euch abgesprochen?',
        oneError:
          '{N} gleiche Tipps von {m}, davon ein Fehler. Habt ihr euch abgesprochen?',
        errors:
          '{N} gleiche Tipps von {m}, davon {e} Fehler. Habt ihr euch abgesprochen?',
      },
      triplets: {
        title: 'Die Drillinge',
        titleMany: 'Die Drillinge',
        body: 'Dieselben Tipps, zu dritt. Da wurde getuschelt.',
      },
      lastMinute: {
        title: 'Auf den letzten Drücker',
        titleMany: 'Auf den letzten Drücker',
        last: 'Hat sich in der allerletzten Minute entschieden.',
        body: {
          one: 'Hat sich eine Minute vor dem Ende der Tipps entschieden.',
          other: 'Hat sich {n} Minuten vor dem Ende der Tipps entschieden.',
        },
      },
      weathervane: {
        title: 'Die Wetterfahne',
        titleMany: 'Die Wetterfahnen',
        body: 'Hat {n}-mal die Meinung geändert, bevor die Entscheidung fiel.',
        bodyMany: 'Haben je {n}-mal die Meinung geändert.',
      },
      group: {
        title: 'Ihr alle',
        titleMany: 'Ihr alle',
        score: '{right} von {total}',
        scoreLabel: 'richtige Tipps',
        better: 'Per Zufall hättet ihr {chance} gehabt. Gar nicht schlecht.',
        same: 'Per Zufall hättet ihr {chance} gehabt. Der Zufall hätte es genauso gut gemacht.',
        worse:
          'Per Zufall hättet ihr {chance} gehabt. Die Wichtel waren gut versteckt.',
        worseNeutral:
          'Per Zufall hättet ihr {chance} gehabt. Alle waren gut versteckt.',
      },
      closeCall: {
        title: 'So knapp',
        big: 'Fast!',
        body: 'Du hattest den Wichtel von {name} gefunden… und dann umentschieden. Das Bauchgefühl hatte recht.',
        bodyNeutral:
          'Du hattest gefunden, wer {name} beschenkt… und dann umentschieden. Das Bauchgefühl hatte recht.',
        bodyMe:
          'Du hattest deinen Wichtel gefunden… und dann umentschieden. Das Bauchgefühl hatte recht.',
        bodyMeNeutral:
          'Du hattest gefunden, wer dich beschenkt… und dann umentschieden. Das Bauchgefühl hatte recht.',
      },
    },
    story: {
      header: 'Die Siegerehrung · {label}',
      progress: 'Bild {index} von {count}',
      close: 'Schließen',
      openingEyebrow: 'Die Antworten sind da',
      openingTitle: 'Wer hat wen\nbeschenkt?',
      openingBody:
        '{players} Spieler, {guesses} Tipps. Mal sehen, was sie wert waren.',
      mySanta: 'Dein Wichtel',
      mySantaNeutral: 'Wer dich beschenkt',
      youSaid: 'Du hattest\n{name} gesagt…',
      noGuess: 'Und dein Wichtel war…',
      noGuessNeutral: 'Und dich beschenkt hat…',
      soWell: 'Und, gut erkannt?',
      right: 'Es war\ntatsächlich {name}!',
      was: 'Es war {name}.',
      rightBody:
        'Enttarnt. Du gehörst zu den {count} von {total}, die es erraten haben.',
      rightSmall: {
        alone: 'Enttarnt. Sonst hat niemand gespielt, und du lagst richtig.',
        two: 'Enttarnt. Ihr wart zu zweit beim Spielen, und du lagst richtig.',
        three:
          'Enttarnt. Ihr wart zu dritt beim Spielen, und du lagst richtig.',
      },
      wrongBody: 'Daneben: Du hattest {name} gesagt.',
      noGuessBody: 'Du hattest keinen Tipp abgegeben. Nächstes Jahr?',
      noGuessBodyOnce: 'Du hattest keinen Tipp abgegeben.',
      endEyebrow: 'Das war es für dieses Jahr',
      endEyebrowOnce: 'Das war es',
      endTitle: 'Frohe Weihnachten,\n{name}',
      endTitleAlone: 'Frohe Weihnachten!',
      endTitleNeutral: 'Danke fürs Mitspielen,\n{name}',
      endTitleAloneNeutral: 'Danke an alle!',
      allResults: 'Alle Ergebnisse ansehen',
      again: 'Von vorne ansehen',
      tapNext: 'Tippe, um weiterzumachen',
    },
  },
} satisfies Dict<typeof fr>;
