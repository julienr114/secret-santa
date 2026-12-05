// Gift lists (README 22.19, lots 21 and 22). See the French file.
export default {
  home: {
    title: 'Wunschlisten',
    on: 'Am {date}',
    untitled: 'Ohne Namen',
  },
  doc: {
    drag: {
      handle: 'Verschieben: {name}',
      placed: '{name}, Position {position} von {count}',
      up: 'Nach oben',
      down: 'Nach unten',
      ideas: { one: '{count} Geschenkidee', other: '{count} Geschenkideen' },
      changed:
        'Die Wunschliste hat sich inzwischen geändert: Versuch es noch einmal.',
    },
    holdersWith: 'Du führst diese Wunschliste mit {names}.',
    holdersAlone: 'Diese Wunschliste zu mehreren führen',
    personMenu: 'Optionen für {name}',
    myPage: 'Meine Seite und mein Geschmack',
    personPage: 'Seite und Geschmack',
    removeFromList: 'Von dieser Wunschliste nehmen',
    deleteFromFamily: 'Aus meinen Leuten löschen',
    deleteMember: '{name} aus meinen Leuten löschen',
    memberDeleted: '{name} aus deinen Leuten gelöscht',
    removed: '{name} von der Wunschliste genommen',
    removeLoses: {
      one: '{count} schon geplantes Geschenk geht verloren.',
      other: '{count} schon geplante Geschenke gehen verloren.',
    },
    titlePlaceholder: 'Name der Wunschliste',
    titleLabel: 'Name der Wunschliste',
    addDate: 'Datum hinzufügen',
    date: 'Datum',
    noDate: 'Ohne Datum',
    noteLabel: 'Dein Willkommenswort',
    noteDefault:
      'Ein paar Geschenkideen, damit du nicht suchen musst. Hak ab, was du schenkst, dann hat niemand dieselbe Geschenkidee. Du hast noch eine? Sie ist willkommen.',
    noteAdd: 'Ein Willkommenswort hinzufügen',
    plannedHolder: {
      one: '{count} Geschenk schon geplant. Nur du siehst die Namen.',
      other: '{count} Geschenke schon geplant. Nur du siehst die Namen.',
    },
    me: 'Ich',
    meTag: '(ich)',
    drawTitle: 'Geschenkideen fürs Secret Santa',
    drawTitleOf: 'Geschenkideen fürs Secret Santa ({name})',
    defaultName: {
      two: '{a} und {b}',
      three: '{a}, {b} und {c}',
      more: '{a}, {b} und {count} andere',
    },
    age: { one: '{count} Jahr', other: '{count} Jahre' },
    size: 'Größe {size}',
    shoe: 'Schuhgröße {size}',
    givenBy: 'Geschenkt von {names}',
    linkTo: 'Link zu {site}',
    anonymous: 'Anonym',
    untickFor: 'Haken entfernen: abgehakt von {names}',
    untickForAnonymous: 'Haken entfernen: anonym abgehakt',
    unticked: 'Haken von {name} entfernt',
    untickedAnonymous: 'Anonymer Haken entfernt',
    offListNotice:
      'Dieses Geschenk ist keine Geschenkidee deiner Wunschliste: {name} hat es selbst hinzugefügt, und nur diese Person kann es entfernen.',
    offListNoticeAnonymous:
      'Dieses Geschenk ist keine Geschenkidee deiner Wunschliste: Jemand hat es selbst hinzugefügt, und nur diese Person kann es entfernen.',
    offList: 'Nicht auf der Wunschliste: {text}',
    anotherIdea: 'Noch ein Geschenk…',
    ideaFor: 'Ein Geschenk für {name}…',
    ideaLabel: 'Geschenk für {name}',
    addSomeone: 'Jemanden hinzufügen',
    severalTitle: 'Eine Liste für mehrere?',
    joined: '{name} steht auf der Liste. Sie heißt jetzt „{title}“.',
    rename: 'Umbenennen',
    severalHelp:
      'Die Kinder, ein Paar: Füge sie hinzu, jede Person bekommt ihren Teil.',
    someoneElse: 'Jemand anderes',
    allIn: 'Alle deine Leute stehen schon auf der Wunschliste.',
    doubtMeTitle: '{name}, bist du das?',
    doubtSameTitle: '{name}, ist das dieselbe Person?',
    doubtOnList: '{name} steht schon auf der Wunschliste.',
    doubtYesMe: 'Ja, das bin ich',
    doubtYesSame: 'Ja, dieselbe Person',
    doubtNo: 'Nein, hinzufügen',
    removePerson: '{name} von der Wunschliste nehmen',
    removePersonConfirm:
      '{name} und die Geschenkideen von dieser Wunschliste nehmen? {name} bleibt bei deinen Leuten.',
    remove: 'Entfernen',
    iconTitle: 'Das Symbol der Wunschliste',
    changeIcon: 'Symbol ändern',
    addLink: 'Link hinzufügen',
    removeLink: 'Link entfernen',
    removeLine: 'Löschen',
    linkPlaceholder: 'Adresse einfügen oder schreiben',
    linkLabel: 'Der Link dieser Geschenkidee',
    linkInvalid:
      'Das ist keine Adresse: Sie beginnt mit https:// oder sieht aus wie beispiel.de.',
    confirmRemove: {
      title: 'Diese Geschenkidee löschen?',
      body: 'Jemand hat sie schon abgehakt: Er sieht sie dann nicht mehr auf der Wunschliste.',
      keep: 'Behalten',
      remove: 'Löschen',
    },
    newPerson: {
      title: 'Jemand anderes',
      description:
        'Kommt zu deinen Leuten, die von Wunschliste zu Wunschliste bleiben.',
      label: 'Vorname',
      add: 'Hinzufügen',
    },
    saving: 'Wird gespeichert…',
  },
  icon: {
    groups: {
      winter: 'Weihnachten und Winter',
      party: 'Geburtstage und Feste',
      moments: 'Große Momente',
      seasons: 'Jahreszeiten',
    },
    colors: {
      pine: 'Tanne',
      brick: 'Ziegel',
      mustard: 'Senf',
      plum: 'Pflaume',
      night: 'Nachtblau',
      kraft: 'Kraftpapier',
    },
  },
  share: {
    and: 'und',
    copyFailed:
      'Kopieren geht hier nicht: Markiere den Link, um ihn zu kopieren.',
    copied: 'Kopiert',
    copiedJoin: 'Link kopiert. Wer ihn öffnet, tritt {name} bei.',
    changed: 'Neuer Link erstellt',
  },
  // « Quelle liste de cadeaux ? » (V3TirageReprendre, V3ListeReprendre,
  // ticket 204): taking up a list held in another occasion.
  reuse: {
    title: 'Welche Wunschliste?',
    take: 'Eine Wunschliste übernehmen',
    create: 'Eine neue Wunschliste erstellen',
  },
  elsewhere: {
    title: 'Was ich anderswo schenke',
    gifts: { one: '{count} Geschenk', other: '{count} Geschenke' },
    lists: { one: '{count} Wunschliste', other: '{count} Wunschlisten' },
    line: 'Am {date} · du schenkst: {gifts}',
    lineNoDate: 'Du schenkst: {gifts}',
  },
  accountCreated: {
    title: 'Gespeichert',
    body: 'Mit deiner Adresse wurde ein Konto erstellt, damit du deine Wunschliste wiederfindest.',
    ok: 'Verstanden',
  },
  sharing: {
    draft: 'Entwurf',
    draftHint: 'Noch sieht sie niemand',
    publish: 'Veröffentlichen',
    publishTitle: 'Veröffentlichen für …',
    whoTitle: 'Wer sieht die Wunschliste?',
    nobody: 'Niemand',
    nobodyHint: 'Entwurf: nur du siehst sie',
    link: 'Alle mit dem Link',
    linkHint: 'Auch ohne Konto',
    seenBy: '{name} sieht sie',
    seenByMany: {
      one: '{count} Person sieht sie',
      other: '{count} Personen sehen sie',
    },
    membersCount: {
      one: '{count} Mitglied',
      other: '{count} Mitglieder',
    },
    publishMembers: {
      one: 'Das einzige Mitglied von {name}',
      other: 'Die {count} Mitglieder von {name}',
    },
    people: {
      one: '{count} Person',
      other: '{count} Personen',
    },
    copyLink: 'Link kopieren',
    changeLink: 'Link ändern',
    renew: {
      title: 'Link ändern?',
      body: 'Der alte Link funktioniert nicht mehr: Du musst den neuen schicken. Wer schon ein Geschenk abgehakt hat, behält die Wunschliste.',
      submit: 'Ändern',
    },
    narrow: {
      title: '„{name}“ entfernen?',
      members: {
        one: 'Sein Mitglied sieht deine Wunschliste nicht mehr.',
        other: 'Seine {count} Mitglieder sehen deine Wunschliste nicht mehr.',
      },
      claimersOf: {
        one: '{count} von ihnen hat ein Geschenk abgehakt und kann sie nicht mehr öffnen. Das Geschenk bleibt geplant.',
        other:
          '{count} von ihnen haben ein Geschenk abgehakt und können sie nicht mehr öffnen. Ihre Geschenke bleiben geplant.',
      },
      claimers: {
        one: '{count} Person hat ein Geschenk abgehakt und kann die Wunschliste nicht mehr öffnen. Das Geschenk bleibt vorgesehen.',
        other:
          '{count} Personen haben ein Geschenk abgehakt und können die Wunschliste nicht mehr öffnen. Ihre Geschenke bleiben vorgesehen.',
      },
      stageMembers: {
        one: '{count} Mitglied sieht deine Wunschliste nicht mehr.',
        other: '{count} Mitglieder sehen deine Wunschliste nicht mehr.',
      },
      toDraft: 'Zurück zum Entwurf?',
      toDraftSubmit: 'Zurück zum Entwurf',
      toMembers: 'Die Wunschliste nur für die Mitglieder?',
      toMembersSubmit: 'Nur für die Mitglieder',
      submit: 'Entfernen',
    },
    closed: {
      loginTitle: 'Diese Wunschliste ist nicht für alle offen',
      loginBody:
        'Wenn sie mit dir geteilt wurde, melde dich an, um sie zu öffnen.',
      login: 'Anmelden',
      title: 'Diese Wunschliste ist nicht mit dir geteilt',
      body: 'Bitte die Person, die dir den Link geschickt hat, sie für dich zu öffnen.',
      // Ticket 215 (V3TirageFiniSansCompte): a personal link whose Secret
      // Santa is over; it says nothing of the list.
      over: {
        title: 'Dieses Wichteln ist vorbei',
        body: 'Der Link öffnet die Wunschliste nicht mehr. Mit einem Konto findest du deine Wichteln und deine Wunschlisten wieder.',
      },
    },
  },
  settings: {
    name: 'Name',
    icon: 'Symbol',
    date: 'Datum',
    title: 'Einstellungen der Wunschliste',
    holders: 'Wer sie führt',
    visibleIn: 'Sie ist sichtbar in',
    remove: 'Entfernen',
    removeFrom: 'Aus „{name}“ entfernen',
    changeLinkHint: 'Der alte funktioniert nicht mehr',
  },
  live: {
    writing: '{name} schreibt…',
    here: {
      one: '{names} ist gerade da.',
      other: '{names} sind gerade da.',
    },
    visitors: {
      one: '{count} Besucher gerade da',
      other: '{count} Besucher gerade da',
    },
  },
  delete: {
    row: 'Wunschliste löschen',
    title: '„{title}“ löschen?',
    titleUntitled: 'Diese Wunschliste löschen?',
    ideas: {
      one: 'Ihre Geschenkidee wird gelöscht.',
      other: 'Ihre {count} Geschenkideen werden gelöscht.',
    },
    planned: {
      one: '{count} schon geplantes Geschenk geht verloren: Wer es abgehakt hat, erfährt es nicht.',
      other:
        '{count} schon geplante Geschenke gehen verloren: Wer sie abgehakt hat, erfährt es nicht.',
    },
    link: 'Ihr Link funktioniert nicht mehr.',
    holders: 'Sie verschwindet auch für {names}.',
    people: 'Die Personen bleiben bei „Meine Leute“, mit ihrer Seite.',
    final: 'Das lässt sich nicht rückgängig machen.',
    confirm: 'Wunschliste löschen',
    done: 'Wunschliste gelöscht',
  },
  single: {
    pill: 'Eine Wunschliste ohne Personen, für eine Hochzeit',
    onePerson: 'Eine Person',
    sorted:
      'Die Wunschliste wird dann nach Personen geordnet. Die schon geschriebenen Geschenkideen gehen an die erste.',
    firstIdea: 'Ein Geschenk…',
    offListAction: 'Ich schenke etwas anderes',
    forGiving: 'Du schenkst es',
    forGivingAnonymous: 'Du schenkst es anonym',
    forProposing: 'Du schlägst vor, zu teilen',
    forLeading: 'Du hast es vorgeschlagen',
    forJoining: 'Ein gemeinsames Geschenk',
    forMany: {
      one: '{count} Person macht mit',
      other: '{count} Personen machen mit',
    },
  },
  resume: {
    untitled: 'Wunschliste ohne Namen',
    again: 'Diese Wunschliste wieder aufnehmen',
    from: 'Übernommen von {title}.',
    fromUntitled: 'Übernommen von einer anderen Wunschliste.',
    marksBefore: 'Die Geschenkideen mit',
    marksAfter:
      'wurden nicht verschenkt: Behalte sie oder lösche sie. Nur du siehst diese Markierung.',
    mark: 'Von der alten Wunschliste übernommen',
  },
  // A list of a year over (ticket 119, V3ListeAnneePassee).
  past: {
    title: {
      christmas: 'Weihnachtsliste {year}',
      birthday: 'Geburtstagsliste {year}',
      birth: 'Geburtsliste {year}',
      wedding: 'Hochzeitsliste {year}',
      housewarming: 'Einweihungsliste {year}',
      other: 'Wunschliste von {year}',
    },
    subtitle: 'Ein vergangenes Jahr',
  },
  holders: {
    here: 'Gerade da',
    title: 'Wer die Wunschliste führt',
    you: 'Das bist du',
    remove: '{name} entfernen',
    leave: 'Diese Wunschliste nicht mehr führen',
    level: {
      manage: 'Verwaltet die Wunschliste',
      write: 'Hilft beim Schreiben',
    },
    levelHelp: {
      write: 'Schreibt die Geschenkideen auf und sieht, wer was schenkt.',
      manage: 'Dazu: teilen, einladen, die Wunschliste löschen.',
    },
    levelOf: 'Die Stufe von {name}',
    invited: 'Eingeladen am {date} · gültig bis {until}',
    expired: 'Einladung abgelaufen · am {date}',
    declined: 'Hat abgelehnt · am {date}',
    resend: 'Erneut senden',
    erase: 'Löschen',
    cancelInvite: 'Einladung zurückziehen',
    inviteTitle: 'Jemanden einladen',
    someoneElse: 'Jemand anderes',
    emailLabel: 'Die E-Mail-Adresse',
    emailHelp:
      'An sie geht die Einladung. Die Person sieht, dass du sie einlädst.',
    can: 'Was die Person tun kann',
    choice: {
      write: {
        title: 'Beim Schreiben helfen',
        text: 'Schreibt und verbessert die Geschenkideen von allen und sieht, wer was schenkt. Kann die Wunschliste weder teilen noch jemanden einladen noch sie löschen.',
      },
      manage: {
        title: 'Die Wunschliste verwalten',
        text: 'Alles, wie du: dazu den Link teilen, jemanden einladen oder entfernen, die Wunschliste löschen.',
      },
    },
    inviteName: '{name} einladen',
    send: 'Einladung senden',
    inviteHelp:
      'Die Person bekommt eine E-Mail und kann ablehnen. Die Einladung gilt 7 Tage.',
    seesAll:
      'Wer die Wunschliste führt, sieht alles, auch was man ihm schenkt, wenn er darauf steht.',
    alreadyHolder: 'Diese Person führt die Wunschliste schon.',
    alreadyInvited: 'Diese Adresse ist schon eingeladen.',
    invitedDone: 'Einladung gesendet',
    resent: 'Einladung erneut gesendet',
    removed: '{name} führt die Wunschliste nicht mehr',
    left: 'Du führst diese Wunschliste nicht mehr',
    lastManager: 'Jemand muss die Wunschliste verwalten.',
    notManager: 'Das können nur die, die die Wunschliste verwalten.',
  },
  // The email to someone a list is shared with by their address (ticket
  // 117, V3ListePartageEmail).
  // « Inviter quelqu'un » to see a list (ticket 117, V3ListeInviter):
  // into its event, by it.
  sharedEmail: {
    subject: '{by} hat die Wunschliste „{title}“ für dich veröffentlicht',
    hello: 'Hallo,',
    intro:
      '{by} hat die Wunschliste „{title}“ für dich veröffentlicht. Hake an, was du schenkst, dann hat niemand dieselbe Geschenkidee.',
    action: 'Zur Wunschliste:',
  },
  inviteEmail: {
    subject: '{by} lädt dich ein, die Wunschliste „{title}“ mitzuführen',
    hello: 'Hallo,',
    intro: {
      write:
        '{by} lädt dich ein, die Wunschliste „{title}“ mitzuführen: die Geschenkideen von allen aufschreiben und sehen, wer was schenkt.',
      manage:
        '{by} lädt dich ein, die Wunschliste „{title}“ mitzuführen: die Geschenkideen von allen aufschreiben, sehen, wer was schenkt, und sie verwalten (den Link teilen, jemanden einladen, sie löschen).',
    },
    action: 'Einladung ansehen:',
    until: 'Sie gilt 7 Tage, bis zum {date}. Du kannst sie auch ablehnen.',
  },
  invitation: {
    pageTitle: 'Einladung',
    title: '{by} lädt dich ein',
    titleNamed: '{name}, {by} lädt dich ein',
    list: 'Die Wunschliste „{title}“ mit {by} führen',
    writes: 'Du schreibst und verbesserst die Geschenkideen von allen.',
    sees: 'Du siehst, wer was schenkt.',
    notManaging:
      'Die Wunschliste teilen, jemanden einladen, sie löschen: Das bleibt bei {by}.',
    managing:
      'Du kannst die Wunschliste teilen, jemanden einladen und sie löschen, wie {by}.',
    firstName: 'Dein Vorname',
    firstNameHelp:
      'Sehen die, mit denen du eine Wunschliste führst oder wichtelst.',
    address:
      'Dein Konto wird mit der Adresse {email} angelegt, an die die Einladung ging. Sonst ist nichts auszufüllen.',
    acceptCreate: 'Annehmen und mein Konto anlegen',
    accept: 'Einladung annehmen',
    decline: 'Nein danke',
    notYou:
      'Du bist nicht {name}? Dieser Link gehört jemand anderem: Öffne ihn nicht an dessen Stelle.',
    about:
      'Under the Tree ist eine kostenlose App ohne Werbung, um Wunschlisten zu führen und unter Nahestehenden auszulosen.',
    aboutRest:
      ' ist eine kostenlose App ohne Werbung, um Wunschlisten zu führen und unter Nahestehenden auszulosen.',
    expired:
      'Diese Einladung gilt nicht mehr. Bitte {by}, sie dir erneut zu senden.',
    declined: 'Du hast diese Einladung abgelehnt.',
    declinedHelp:
      '{by} sieht das, ohne den Grund zu erfahren. Wenn du es dir anders überlegst, bitte um eine neue Einladung.',
    accepted: 'Du hast diese Einladung schon angenommen.',
    acceptedHelp: 'Melde dich an, um die Wunschliste „{title}“ zu öffnen.',
    login: 'Anmelden',
    unknown: 'Dieser Einladungslink funktioniert nicht mehr.',
    unknownHelp:
      'Die Einladung wurde vielleicht zurückgezogen oder durch eine andere ersetzt.',
  },
  family: {
    title: 'Meine Leute',
    intro:
      'Die Menschen, für die du Wunschlisten führst. Nur du siehst sie hier.',
    onLists: {
      one: 'auf {count} Wunschliste',
      other: 'auf {count} Wunschlisten',
    },
    onNone: 'auf keiner Wunschliste',
    add: 'Jemanden hinzufügen',
    help: 'Tippe auf eine Person, um ihre Seite zu ändern oder sie zu löschen.',
    remove: {
      title: '{name} löschen?',
      noMore: '{name} wird bei „Jemanden hinzufügen“ nicht mehr vorgeschlagen.',
      erased: 'Seite und Geschmack werden gelöscht.',
      lists: {
        one: '{name} steht auf {count} Wunschliste, {titles}.',
        other: '{name} steht auf {count} Wunschlisten: {titles}.',
      },
      listTitle: '„{title}“',
      ideas: {
        one: 'Die Geschenkidee verschwindet von dort.',
        other: 'Die {count} Geschenkideen verschwinden von dort.',
      },
      planned: {
        one: '{count} schon geplantes Geschenk geht verloren.',
        other: '{count} schon geplante Geschenke gehen verloren.',
      },
      final: 'Das ist endgültig.',
      rather:
        'Um die Person nur von einer Wunschliste zu nehmen und bei deinen Leuten zu behalten, wähle lieber „Von dieser Wunschliste nehmen“.',
      confirm: '{name} löschen',
    },
  },
  person: {
    account: {
      title: 'Eigenes Konto',
      linked: 'Mit dem eigenen Konto verknüpft',
      waiting: 'Noch kein Konto mit dieser Adresse',
      unlink: 'Verknüpfung lösen',
    },
    field: {
      birth: 'Geburtsdatum',
      birthMine: 'Mein Geburtsdatum',
      clearDate: 'Datum löschen',
      shoe: 'Schuhgröße oder -größen',
      shoeMine: 'Meine Schuhgröße oder -größen',
      child: 'Kind',
      adult: 'Jugendliche und Erwachsene',
      clearAll: 'Alles löschen',
      clothing: 'Kleidergröße',
      clothingMine: 'Meine Kleidergröße',
      clothingPlaceholder: '6 Jahre, M, 38, eher groß…',
      email: 'E-Mail-Adresse',
      emailField: 'E-Mail-Adresse',
      emailPlaceholder: 'vorname@beispiel.de',
      emailHelp:
        'Freiwillig. Mit einem Konto unter dieser Adresse kann {name} die eigenen Geschenkideen auf deinen Wunschlisten aufschreiben.',
      emailLinked:
        'Auf deinen Wunschlisten kann {name} die eigenen Geschenkideen aufschreiben, ohne zu sehen, wer was schenkt.',
      or: 'oder',
      counter: '{count} / {max}',
    },
    noValue: 'Keine',
    context: 'Meine Leute',
    delete: 'Aus meinen Leuten löschen',
    practical: 'Praktisches',
    birth: 'Geburtsdatum',
    birthValue: '{date} · {age}',
    clothing: 'Kleidergröße',
    shoe: 'Schuhgröße',
    name: 'Vorname',
    icon: 'Symbol von {name}',
    tastes: 'Vorlieben',
    prefers: 'Bei Geschenken mag {name} lieber…',
    noAnswer: 'Noch keine Antwort.',
    answer: 'Die Fragen für {name} beantworten',
    texts: {
      lately: 'Gerade',
      wouldHelp: 'Was nützen würde',
      avoid: 'Zu vermeiden',
    },
    none: 'Nichts',
  },
  tour: {
    of: '{at} von {count}',
    skip: 'Überspringen',
    next: 'Weiter',
    secret: {
      me: {
        title: 'Dein Teil',
        body: 'Das bist du auf der Wunschliste. Was du hier schreibst, sehen die anderen, sobald die Wunschliste veröffentlicht ist.',
      },
      line: {
        title: 'Eine Geschenkidee pro Zeile',
        body: 'Füge einen Link hinzu, wenn du das Teil gefunden hast.',
      },
      share: {
        title: 'Wer sie sieht',
        body: 'Im Moment niemand. „Veröffentlichen“ öffnet sie für die Mitglieder des Anlasses oder für alle mit dem Link.',
      },
      name: {
        title: 'Name und Datum',
        body: 'Tipp einen Text an, um ihn zu ändern.',
      },
      add: {
        title: 'Eine Wunschliste für mehrere',
        body: 'Füge deine Kinder oder jemand Nahestehendes hinzu: Jede Person hat ihren Teil.',
      },
    },
    create: {
      name: {
        title: 'Name und Datum',
        body: 'Sie kommen vom Anlass. Tipp einen Text an, um ihn zu ändern.',
      },
      add: {
        title: 'Eine Wunschliste für mehrere',
        body: 'Füge deine Kinder oder jemand Nahestehendes hinzu: Jede Person hat ihren Teil.',
      },
      share: {
        title: 'Noch sieht sie niemand',
        body: '„Veröffentlichen“ wählt, wer sie sieht, wann du willst.',
      },
    },
    firstLine: {
      title: 'Eine Geschenkidee pro Zeile',
      body: 'Füge einen Link hinzu, wenn du das Teil gefunden hast.',
    },
  },
  line: {
    handle: 'Verschieben oder die Optionen dieser Zeile öffnen',
    menu: 'Optionen der Zeile',
    wish: 'Wunsch',
    star: { one: '{count} Stern', other: '{count} Sterne' },
    stars: 'Wunsch: {count} von 3',
    toTitle: 'Zur Überschrift machen',
    toIdea: 'Wieder zur Geschenkidee machen',
    up: 'Nach oben',
    down: 'Nach unten',
    moveTo: 'Verschieben zu…',
    moveTitle: 'Verschieben zu',
    remove: 'Zeile löschen',
  },
  visitor: {
    ideaForMe: 'Ein Geschenk für dich…',
    anotherForMe: 'Noch ein Geschenk für dich…',
    holder: 'Die Wunschliste von {name}',
    holderOn: '{date} · die Wunschliste von {name}',
    occasionOn: '{occasion} · am {date}',
    heldBy: {
      one: 'Geführt von {a}',
      two: 'Geführt von {a} und {b}',
      three: 'Geführt von {a}, {b} und {c}',
      more: {
        one: 'Geführt von {a}, {b} und {count} weiteren',
        other: 'Geführt von {a}, {b} und {count} weiteren',
      },
    },
    youHold: 'Du führst diese Wunschliste: Du siehst, wer was schenkt.',
    // Ticket 215: the part of the one I drew, opened by the right of the draw.
    follow: {
      bell: 'Dieser Wunschliste folgen',
      bellOn: 'Was du auf dieser Wunschliste verfolgst',
      title: 'Über neue Geschenkideen informieren',
      wholeList: 'Die ganze Wunschliste',
      on: 'Du wirst über neue Geschenkideen informiert.',
      off: 'Du folgst dieser Wunschliste nicht mehr.',
    },
    openDoc: 'Meine Wunschliste bearbeiten',
    giving: 'Du schenkst es',
    taken: 'Vergeben',
    takenNow: 'Jemand hat es gerade abgehakt: Es ist schon vergeben.',
    groupMany: { one: '{count} Person', other: '{count} Personen' },
    and: 'und',
    join: 'Mitmachen',
    joined: 'Du machst mit',
    surprise: 'Ein Überraschungsgeschenk, nicht auf der Wunschliste',
    myOffList: 'Du schenkst, nicht auf der Wunschliste: {text}',
    offListAction: 'Ich schenke {name} etwas anderes',
    tick: 'Ich schenke es: {idea}',
    untick: 'Ich schenke es nicht mehr: {idea}',
    gone: 'Dieser Link funktioniert nicht mehr. Frag nach dem neuen, wer die Wunschliste führt.',
  },
  claim: {
    noted: '{idea}: notiert',
    together: '{idea}, gemeinsam',
    forGiving: 'Für {name} · du schenkst es',
    forGivingAnonymous: 'Für {name} · du schenkst es anonym',
    forProposing: 'Für {name} · du schlägst vor, zu teilen',
    forLeading: 'Für {name} · du hast es vorgeschlagen',
    forJoining: 'Für {name}',
    forMany: {
      one: 'Für {name} · {count} Person macht mit',
      other: 'Für {name} · {count} Personen machen mit',
    },
    alone: 'Ich schenke es allein',
    aloneHelp:
      '{name} weiß, dass du es bist. Die anderen sehen nur, dass es vergeben ist.',
    aloneHelpHolder: 'Die anderen sehen nur, dass es vergeben ist.',
    anonymous: 'Ich schenke es allein, anonym',
    anonymousHelp: 'Niemand weiß, dass du es bist, nicht einmal {name}.',
    anonymousMode:
      'Anonymer Modus ist an. Für eine andere Wahl schalte ihn oben in der Wunschliste aus.',
    anonymousModeJoin:
      'Anonymer Modus ist an: Mitmachen würde deinen Vornamen zeigen. Schalte ihn oben in der Wunschliste aus, um mitzumachen.',
    group: 'Wir schenken es gemeinsam',
    groupHelp: 'Andere können mitmachen und sehen deinen Vornamen.',
    howLabel: 'Wie du es schenkst',
    visible: 'Dein Vorname wird sichtbar',
    visibleHelp:
      'für alle, die die Wunschliste öffnen, damit sie mitmachen können. Das Geld regelt ihr untereinander.',
    noteLabel: 'Ein Wort an sie',
    optional: '(optional)',
    notePlaceholder: 'Ich kaufe es, teilen wir?',
    done: 'Fertig',
    propose: 'Teilen vorschlagen',
    giveUp: 'Doch nicht, ich schenke es nicht mehr',
    passesTo: '{names} bleiben: Das Geschenk geht an {next}.',
    passesToOne: '{names} bleibt: Das Geschenk geht an {next}.',
    full: 'Wir sind vollständig',
    fullHelp:
      'Die Zeile wird durchgestrichen, und niemand kann mehr mitmachen.',
    staysYours:
      'Wenn niemand mitmacht, bleibt das Geschenk bei dir: Es zählt als geplantes Geschenk.',
    me: 'Du',
    opened: 'Hat es vorgeschlagen',
    joinVisible: 'Wenn du mitmachst,',
    joinVisibleBold: 'wird dein Vorname sichtbar',
    joinVisibleEnd:
      'für alle, die die Wunschliste öffnen. Die App regelt kein Geld: Ihr klärt das untereinander.',
    participate: 'Ich mache mit',
    notThisTime: 'Diesmal nicht',
  },
  // « Cocher pour quelqu'un » (21 November 2026): the sheet « Qui l'offre ? ».
  who: {
    title: 'Wer schenkt es?',
    forName: '{idea} · für {name}',
    trace: {
      ticked: 'Abgehakt von {name}, {when}',
      tickedMe: 'Abgehakt von dir, {when}',
      noted: 'Eingetragen von {name}, {when}',
      notedMe: 'Eingetragen von dir, {when}',
      proposed: 'Vorgeschlagen von {name}, {when}',
      proposedMe: 'Vorgeschlagen von dir, {when}',
    },
    today: 'heute',
    on: 'am {date}',
    howMany: 'Wie viele es schenken',
    one: 'Eine Person',
    several: 'Mehrere',
    people: 'Wer es schenkt',
    me: 'Ich',
    holdsWithYou: 'Führt die Wunschliste mit dir',
    noEmail: 'Keine E-Mail-Adresse',
    someoneElse: 'Jemand anderes …',
    open: 'Andere können noch mitmachen',
    closed: 'Niemand kann mehr mitmachen',
    save: 'Speichern',
    change: '{idea}: ändern, wer es schenkt',
    other: {
      title: 'Jemand anderes',
      name: 'Vorname',
      email: 'E-Mail-Adresse',
      emailPlaceholder: 'vorname@beispiel.de',
      emailHelp:
        'Mit der Adresse findet die Person dieses Geschenk, wenn sie sich anmeldet. Es wird keine E-Mail verschickt.',
      add: 'Hinzufügen',
    },
  },
  chips: {
    closed: 'Vollständig',
    givingAnonymous: 'Du schenkst es anonym',
    joinWith: 'Bei {names} mitmachen für {idea}',
    joinIdea: 'Mitmachen für {idea}',
    mineLabel: '{idea}, du schenkst es: ändern oder nicht mehr schenken',
    mineAnonymousLabel:
      '{idea}, du schenkst es anonym: ändern oder nicht mehr schenken',
    mineGroupLabel: '{idea}, du machst mit: ändern oder nicht mehr mitmachen',
  },
  mode: {
    title: 'Anonymer Modus',
    offTitle: 'Anonymen Modus ausschalten?',
    offBody:
      'Dein Vorname erscheint bei dem, was du für {name} abhakst. {name} und die anderen werden vermuten, dass du {name} gezogen hast.',
    offBodyMany:
      'Dein Vorname erscheint bei dem, was du für die Person abhakst, die du gezogen hast. Sie und die anderen werden vermuten, dass du sie gezogen hast.',
    stay: 'Anonym bleiben',
    offAnyway: 'Trotzdem ausschalten',
    why: 'Warum?',
    off: 'Aus: Wenn du ein Geschenk abhakst, sehen die, die die Wunschliste führen, deinen Vornamen. Die anderen sehen nur, dass es vergeben ist.',
    on: 'An: Wenn du ein Geschenk abhakst, sieht niemand deinen Vornamen, auch nicht die, die die Wunschliste führen. Sie sehen „Anonym“.',
    noticeTitle: 'Wir haben den anonymen Modus für dich aktiviert',
    noticeBody:
      'Du schenkst beim Wichteln jemandem von dieser Wunschliste etwas: Deine Häkchen verraten deinen Vornamen nicht. Du kannst ihn oben ausschalten, etwa um auch ein Geschenk unter deinem Vornamen zu machen.',
    understood: 'Verstanden',
  },
  login: {
    title: 'Deine E-Mail-Adresse, zum Abhaken',
    titleFollow: 'Deine E-Mail-Adresse, um zu folgen',
    introFollow:
      'Sie dient dazu, dich über neue Geschenkideen zu benachrichtigen, so wie du es wählst. Kein Passwort: Du bekommst einen Link.',
    intro:
      'Damit findest du wieder, was du abgehakt hast, und kannst es zurücknehmen. Kein Passwort: Du bekommst einen Link.',
    email: 'E-Mail-Adresse',
    emailPlaceholder: 'du@beispiel.de',
    firstName: 'Dein Vorname',
    firstNamePlaceholder: 'Den {name} sehen wird',
    send: 'Meinen Link erhalten',
    waiting: '„{idea}“ wartet auf dich: Du hakst es ab, wenn du zurückkommst.',
    sent: 'Unterwegs: Öffne den Link, der an {email} ging, auf diesem Telefon.',
  },
  offList: {
    noteHint: 'Notiere hier, was du schenkst',
    edit: 'Ändern',
    inlineHint:
      '{name} liest diese Worte. Die anderen sehen nur „Ein Überraschungsgeschenk, nicht auf der Wunschliste“.',
  },
  // The note after the first tick (Correction 30).
  guide: {
    title: 'Notiert',
    body: 'Tippe auf „Du schenkst es“, um es gemeinsam mit anderen zu schenken oder anonym zu werden.',
    bodyAnonymous:
      'Tippe auf „Du schenkst es anonym“, um es dir anders zu überlegen.',
  },
  // The tastes on the thread of a person, and the list opened from a draw
  // (ticket 218).
  thread: {
    theirs: 'Vorlieben',
    mine: 'Meine Vorlieben',
    mineSurprise: {
      first: 'Ich mag Überraschungen',
      second: 'Ich weiß lieber, was ich bekomme',
    },
    ideasTheirs: 'Geschenkideen',
    ideasMine: 'Meine Geschenkideen',
    ideas: 'Geschenkideen',
    remind: 'Hak ab, was du schenkst. Niemand erfährt, dass du es bist.',
    remindPlain: 'Hak ab, was du schenkst.',
    remindOwn:
      '{name} sieht, dass eine Idee vergeben ist, aber nicht von wem. Um die Überraschung zu bewahren, kannst du nichts abhaken.',
    noIdea: 'Noch keine konkrete Geschenkidee.',
    noTastes: 'Noch nicht geschrieben.',
    askTitle: 'Nach Ideen fragen',
    askText: 'Ohne zu sagen, dass du es bist',
    seeAll: 'Ganze Liste {title} ansehen',
    seeAllText: 'Die Ideen von {name} stammen aus dieser Liste.',
    addTastes: 'Vorlieben hinzufügen',
    addTastesText: 'Als Entscheidungshilfe',
    editTastes: 'Vorlieben ändern',
    editMine: 'Meine Vorlieben ändern',
    mineTitle: 'Was mir Freude machen würde',
    mineSub: 'Wer dich zieht, sieht es. Sonst niemand.',
    sayTitle: 'Sagen, was ich mag',
    sayText: 'Drei Fragen, eine Minute',
    ideaPlaceholder: 'Eine Geschenkidee…',
    ideaHelp: 'Ein Link, eine Größe, eine Farbe: alles hilft',
  },
};
