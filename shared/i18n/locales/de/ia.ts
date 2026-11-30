// Ticket 183 (docs/spec/v3/ia-la-doc.md, Entwürfe BrancherIA und
// BrancherIAOutils): die öffentlichen Seiten `/ia` und `/ia/outils`. « KI »,
// nie eine Marke. Die technischen Namen der Werkzeuge werden nicht übersetzt.
export default {
  title: 'Deine KI verbinden',
  description:
    'Verbinde die KI, die du schon nutzt, mit Under the Tree: Sie führt deine Wunschlisten und bereitet das Wichteln vor, ohne je zu wissen, wer wen beschenkt.',
  intro:
    'Deine KI kann deine Listen lesen, Ideen hinzufügen, sagen, was du schenkst, und ein Wichteln vorbereiten. Sie läuft über dein Konto, mit deiner Erlaubnis.',
  address: 'Die Adresse für sie',
  copy: 'Adresse kopieren',
  copied: 'Adresse kopiert',
  protocol: 'Protokoll',
  protocolValue: 'MCP, HTTP',
  connection: 'Verbindung',
  connectionValue: 'OAuth: du sagst hier ja',
  can: 'Was sie kann',
  canHint: 'Du wählst beim Verbinden. Nie mehr als du selbst.',
  never: {
    title: 'Was sie nie kann',
    draw: 'Wissen, wen du beschenkst',
    drawText: 'Nicht einmal bei deiner eigenen Auslosung.',
    email: 'Eine E-Mail-Adresse sehen',
    emailText: 'Außer deiner eigenen.',
    send: 'Senden, einladen, auslosen',
    sendText:
      'Keine E-Mail, keine Einladung, keine Auslosung, keine Änderung, wer eine Liste sieht.',
    delete: 'Löschen',
    deleteText: 'Keine Liste, keine Veranstaltung, kein Konto.',
  },
  data: 'Deine Daten',
  dataText:
    'Was sie liest, geht an das Unternehmen hinter deiner KI. Alles, was sie ändert, wird notiert, und du trennst sie mit einem Tipp unter „Mein Konto“, „Meine KIs“.',
  tools: 'Die 18 Werkzeuge im Detail',
  question: 'Eine Frage: {link}',
  more: 'Wie es funktioniert, im Detail',
  outils: {
    title: 'Die Werkzeuge deiner KI',
    description:
      'Die {count} Werkzeuge, die deine KI bei Under the Tree nutzen kann: was jedes tut, was es braucht, und ein Beispiel.',
    intro:
      'Under the Tree organisiert Geschenke in der Familie: geteilte Listen, auf denen jede Person abhakt, was sie schenkt, ohne dass die beschenkte Person es weiß, und Wichteln.',
    intro2:
      'Deine KI tut dort, was du selbst tun würdest, in deinem Namen, mit den Berechtigungen, die du ihr gibst. Sie weiß nie, wer wen beschenkt.',
    words: 'Die Wörter',
    list: 'Liste',
    listText:
      'Eine Wunschliste, mit ihren Personen und, für jede, ihren Zeilen.',
    line: 'Zeile',
    lineText:
      'Eine Idee (ein Text, ein Link, 0 bis 3 Sterne) oder ein Titel, der ordnet.',
    claim: 'Abhaken',
    claimText: 'Sagen „Das schenke ich“. Die Person sieht es nicht.',
    asks: 'Verlangt: ',
    prepares:
      'Deine KI bereitet vor, du startest: die Einladungen und die Auslosung bleiben bei dir, in der Anwendung.',
    limits: 'Die Grenzen',
    limitText:
      'Text einer Zeile: 200 Zeichen. Link: http oder https, 2 000 Zeichen. „Im Moment“ und „Ich vermeide“: 300. Eine Größe: 40.',
    limitDay:
      'Pro Tag und pro KI: 10 Häkchen, 50 Schreibvorgänge und 50 Aufrufe von „Organisieren“, davon 2 Veranstaltungen und 2 Wichteln.',
    limitClaim:
      'Kein anonymes Häkchen, keines für jemand anderen, kein Geschenk von mehreren.',
    limitNever:
      'Nie: wissen, wen du beschenkst, eine andere E-Mail-Adresse als deine sehen, eine E-Mail senden, einladen, teilen, eine Auslosung starten, eine Liste, eine Veranstaltung oder ein Konto löschen.',
    refusals: 'Die Ablehnungen',
    notFound:
      'Was das Werkzeug sucht, gibt es nicht, oder du kannst es nicht sehen.',
    notAllowed: 'Deine KI hat die Berechtigung nicht.',
    refused:
      'Die Anwendung würde es dir auch verweigern (eine schon vergebene Idee, die Obergrenze einer Liste), mit einem Satz, der sagt, warum.',
    limit: 'Die Tagesgrenze ist erreicht.',
    paused: 'Die Administration hat die KIs ausgesetzt.',
  },
  tool: {
    whoami: {
      does: 'Dein Vorname, deine Sprache, ihre Berechtigungen.',
      example: '„Was kannst du hier tun?“',
    },
    list_my_lists: {
      does: 'Die Listen, die du führst.',
      example: '„Zeig mir meine Listen.“',
    },
    list_lists_shared_with_me: {
      does: 'Die Listen anderer, über deine Veranstaltungen.',
      example: '„Welche Listen kann ich für Weihnachten ansehen?“',
    },
    get_list: {
      does: 'Eine ganze Liste, und ob jede Idee frei oder vergeben ist.',
      example: '„Was gibt es für Léo noch zu schenken?“',
    },
    list_my_people: {
      does: 'Deine Angehörigen: Alter, Größen, Vorlieben.',
      example: '„Welche Schuhgröße hat Zoé?“',
    },
    list_my_events: {
      does: 'Deine Veranstaltungen und ihre Wichteln.',
      example: '„Wie hoch ist das Budget bei Oma?“',
    },
    list_my_claims: {
      does: 'Was du abgehakt hast.',
      example: '„Was schenke ich dieses Jahr?“',
    },
    add_line: {
      does: 'Fügt eine Idee oder einen Titel hinzu.',
      example: '„Füge ein Laufrad für Zoé hinzu, drei Sterne.“',
    },
    update_line: {
      does: 'Ändert Text, Link oder Sterne.',
      example: '„Setz den Link des Ladens auf die Murmelbahn.“',
    },
    remove_line: {
      does: 'Entfernt eine Zeile.',
      example: '„Nimm die Filzstifte von meiner Liste.“',
    },
    update_profile: {
      does: 'Ändert „Im Moment“, „Ich vermeide“, die Größen.',
      example: '„Notier, dass Léo Schuhgröße 31 hat.“',
    },
    claim_idea: {
      does: 'Hakt eine freie Idee in deinem Namen ab. 10 pro Tag.',
      example: '„Sag, dass ich das Laufrad schenke.“',
    },
    unclaim_idea: {
      does: 'Nimmt dein Häkchen weg.',
      example: '„Ich schenke das Buch doch nicht mehr.“',
    },
    create_event: {
      does: 'Legt eine Veranstaltung an, die du organisierst.',
      example: '„Leg Weihnachten 2027 bei Oma an, am 25. Dezember.“',
    },
    create_secret_santa: {
      does: 'Legt dort ein Wichteln an. Nichts wird gesendet.',
      example: '„Füge ein Wichteln hinzu, Budget 30 €, mit dem Spiel.“',
    },
    update_secret_santa: {
      does: 'Ändert seine Einstellungen, vor der Auslosung.',
      example: '„Setz das Budget auf 20 €.“',
    },
    add_participants: {
      does: 'Fügt Mitglieder oder neue Personen hinzu.',
      example: '„Füge Léa, Hugo und Rose hinzu.“',
    },
    remove_participant: {
      does: 'Entfernt eine teilnehmende Person, vor der Auslosung.',
      example: '„Nimm Hugo raus, er kommt nicht.“',
    },
  },
};
