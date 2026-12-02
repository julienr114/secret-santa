// Ticket 133 (docs/spec/v3/assistant.md): « Meine KIs » und « Deine KI
// verbinden? ». Das Wort auf dem Bildschirm ist « KI » (Julien, 27.
// November 2026), nie eine Marke.
export default {
  title: 'Meine KIs',
  intro: 'Die KIs, die du mit deinem Konto verbunden hast.',
  none: 'Keine KI verbunden.',
  perms: {
    read: 'Lesen',
    write: 'Ändern',
    claim: 'Für mich abhaken',
    organize: 'Organisieren',
  },
  permHint: {
    read: 'Deine Wunschlisten, die deiner Veranstaltungen, wie es um deine Wichteln steht',
    write: 'Geschenkideen auf deinen Wunschlisten hinzufügen und ändern',
    claim: 'Sagen, dass du ein Geschenk machst, oder es wieder abhaken',
    organize:
      'Eine Veranstaltung und ihr Wichteln vorbereiten, ohne etwas zu senden',
  },
  line: '{perms} · verbunden am {date} · {used}',
  used: 'genutzt {when}',
  neverUsed: 'nie genutzt',
  unplug: 'Trennen',
  unplugOne: '{name} trennen',
  unplugged: 'KI getrennt',
  did: {
    title: 'Was sie getan hat, in den letzten 30 Tagen',
    none: 'Noch nichts.',
    note: 'Alles, was eine KI ändert, steht hier. Zum Korrigieren gehst du über die Wunschliste.',
    added: '„{idea}“ zur Wunschliste „{list}“ hinzugefügt',
    addedTitle: 'Den Titel „{idea}“ zur Wunschliste „{list}“ hinzugefügt',
    changed: '„{idea}“ in der Wunschliste „{list}“ geändert',
    removed: '„{idea}“ aus der Wunschliste „{list}“ entfernt',
    profile: 'Das Profil von {name} geändert',
    claimed: '„{idea}“ für dich abgehakt, auf „{list}“',
    unclaimed: '„{idea}“ für dich wieder abgehakt, auf „{list}“',
    eventCreated: 'Hat die Veranstaltung „{event}“ angelegt',
    prepared: {
      one: 'Hat das Wichteln „{santa}“ von „{event}“ vorbereitet, {count} teilnehmende Person',
      other:
        'Hat das Wichteln „{santa}“ von „{event}“ vorbereitet, {count} Teilnehmende',
    },
    santaChanged:
      'Hat die Einstellungen des Wichtelns „{santa}“ von „{event}“ geändert',
    participantRemoved:
      'Hat eine teilnehmende Person aus dem Wichteln „{santa}“ von „{event}“ entfernt',
    read: {
      whoami: 'Dein Profil gelesen',
      list_my_lists: 'Deine Wunschlisten gelesen',
      list_lists_shared_with_me:
        'Die Wunschlisten deiner Veranstaltungen gelesen',
      get_list: 'Die Wunschliste „{list}“ gelesen',
      list_my_people: 'Deine Leute gelesen',
      list_my_events: 'Gelesen, wie es um deine Veranstaltungen steht',
      list_my_claims: 'Gelesen, was du abgehakt hast',
    },
    refused: {
      not_allowed: 'Hat nach etwas gefragt, das du nicht erlaubt hast',
      limit: 'Wurde gestoppt: Tageslimit erreicht',
      paused: 'Wurde gestoppt: die KIs sind ausgesetzt',
      refused: 'Versucht, abgelehnt',
      not_found: 'Versucht, abgelehnt',
    },
  },
  connect: {
    title: 'Eine KI verbinden',
    text: 'Füge in deiner KI einen Connector mit dieser Adresse hinzu. Sie bringt dich zum Erlauben hierher zurück.',
    address: 'Adresse',
    action: 'Mit einem Schlüssel testen',
  },
  copy: 'Kopieren',
  copied: 'Kopiert',
  never: 'Keine KI kann wissen, wer wen beschenkt.',
  authorize: {
    connected: 'Angemeldet: {name}',
    title: 'Deine KI verbinden?',
    asks: '„{name}“ möchte auf dein Under-the-Tree-Konto zugreifen.',
    place: 'Du kehrst zu {place} zurück.',
    gone: 'Diese Anfrage gibt es nicht mehr. Geh zurück zu deiner KI und fang neu an.',
    keyTitle: 'Mit einem Schlüssel testen',
    nameLabel: 'Ihr Name',
    defaultName: 'Meine KI',
    group: 'Was du erlaubst',
    never: 'Was sie nie tun kann',
    neverDraw: 'Wissen, wer wen beschenkt.',
    neverDrawText:
      'Ihr wird kein Ergebnis der Auslosung gegeben, auch nicht deins.',
    neverTicks: 'Sehen, wer ein Geschenk abgehakt hat.',
    neverActs:
      'Eine E-Mail senden, eine Wunschliste veröffentlichen, eine Auslosung starten, irgendetwas löschen.',
    leaves: 'Was sie liest, geht an ihren Anbieter.',
    leavesText:
      'Die Vornamen und das Alter deiner Leute, deine Geschenkideen: Du entscheidest, sie ihr anzuvertrauen. Du kannst sie jederzeit unter „Mein Konto“ trennen.',
    allow: 'Erlauben',
    refuse: 'Ablehnen',
    data: 'Deine Daten, im Klartext',
    done: 'KI verbunden',
    key: 'Ihr Schlüssel',
    keyHint: 'Er wird nur einmal angezeigt.',
    finish: 'Fertig',
  },
};
