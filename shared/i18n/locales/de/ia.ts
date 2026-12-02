// Ticket 183 (docs/spec/v3/ia-la-doc.md, Entwürfe BrancherIA und
// BrancherIAOutils): die öffentlichen Seiten `/ia` und `/ia/outils`. « KI »,
// nie eine Marke. Die technischen Namen der Werkzeuge werden nicht übersetzt.
export default {
  title: 'Deine KI verbinden',
  description:
    'Verbinde die KI, die du schon nutzt, mit Under the Tree: Sie führt deine Wunschlisten und bereitet das Wichteln vor, ohne je zu wissen, wer wen beschenkt.',
  intro:
    'Deine KI kann deine Wunschlisten lesen, Geschenkideen hinzufügen, sagen, was du schenkst, und ein Wichteln vorbereiten.',
  address: 'Die Adresse des Servers',
  copy: 'Adresse kopieren',
  copied: 'Adresse kopiert',
  connector: 'Füge sie als Connector in deiner KI hinzu.',
  needAccount: {
    title: 'Du brauchst ein Konto.',
    text: 'Deine KI läuft darüber, mit deiner Erlaubnis.',
    create: 'Konto erstellen',
    login: 'Anmelden',
  },
  plugged: {
    title: 'Verbundene KIs',
    line: '{perms} · verbunden am {date}',
    none: 'Noch keine KI verbunden.',
    manage: 'In „Meine KIs“ verwalten',
  },
  examples: {
    title: 'Beispiele für Anfragen',
    lists: 'Wunschlisten',
    gifts: 'Geschenke',
    santa: 'Wichteln',
    l1: 'Füge ein 16-Zoll-Fahrrad zu Léos Wunschliste hinzu.',
    l2: 'Welche Schuhgröße hat Zoé?',
    g1: 'Was gibt es für Oma noch zu schenken?',
    g2: 'Sag, dass ich das Laufrad schenke.',
    s1: 'Organisiere das Weihnachts-Wichteln, Budget 30 €.',
  },
  faq: {
    title: 'Häufige Fragen',
    q0: 'Mit welchen KIs funktioniert es?',
    a0: 'Claude, ChatGPT (im Entwicklermodus), Le Chat von Mistral und jede KI, die einen MCP-Connector akzeptiert.',
    q1: 'Bestimme ich, was sie darf?',
    a1: 'Ja, beim Verbinden: lesen, ändern, für dich abhaken, organisieren.',
    q2: 'Kann sie ein Geschenk für mich abhaken?',
    a2: 'Ja, wenn du es erlaubst. Höchstens 10 am Tag.',
    q3: 'Kann sie das Wichteln organisieren?',
    a3: 'Sie bereitet es vor. Auslosung und Einladungen bleiben bei dir.',
    q4: 'Weiß sie, wen ich beschenke?',
    a4: 'Nein, nie. Auch nicht bei deiner eigenen Auslosung.',
    q5: 'Kann sie meiner Familie schreiben?',
    a5: 'Nein. Keine E-Mail, keine Einladung.',
    q6: 'Kann ich sie trennen?',
    a6: 'Ja, mit einem Fingertipp, unter „Meine KIs“.',
  },
  more: 'Wie es funktioniert, im Detail',
  tech: 'Technische Dokumentation',
  question: 'Eine Frage: {link}',
  outils: {
    title: 'Der MCP-Server',
    eyebrow: 'Technische Dokumentation',
    address: 'Adresse',
    protocol: 'Protokoll',
    protocolValue: 'MCP, HTTP-Transport (Streamable HTTP)',
    connection: 'Verbindung',
    connectionValue:
      'OAuth. Deine KI schickt dich zu Under the Tree, du wählst die Berechtigungen, du sagst Ja. Du trennst sie unter „Mein Konto“, „Meine KIs“.',
    description:
      'Die {count} Werkzeuge, die deine KI bei Under the Tree nutzen kann: was jedes tut, was es braucht, und ein Beispiel.',
    intro:
      'Under the Tree organisiert Geschenke in der Familie: geteilte Wunschlisten, auf denen jede Person abhakt, was sie schenkt, ohne dass die beschenkte Person es weiß, und Wichteln.',
    intro2:
      'Deine KI tut dort, was du selbst tun würdest, in deinem Namen, mit den Berechtigungen, die du ihr gibst. Sie weiß nie, wer wen beschenkt.',
    words: 'Die Wörter',
    list: 'Wunschliste',
    listText:
      'Eine Wunschliste hat Personen (für die sie gemacht ist) und, für jede, Zeilen. Sie ist ein Entwurf, für die Mitglieder ihrer Anlässe veröffentlicht, oder für alle offen, die den Link haben.',
    line: 'Zeile',
    lineText:
      'Eine Geschenkidee (ein Text, ein Link, 0 bis 3 Sterne) oder ein Titel, der ordnet.',
    claim: 'Abhaken',
    claimText: 'Sagen „Das schenke ich“. Die Person sieht es nicht.',
    occasion: 'Anlass',
    occasionText:
      'Ein Weihnachten, ein Geburtstag… (event in den Tools). Seine Mitglieder sehen die für ihn veröffentlichten Wunschlisten. Er kann Wichteln haben.',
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
      'Nie: wissen, wen du beschenkst, eine andere E-Mail-Adresse als deine sehen, eine E-Mail senden, einladen, eine Wunschliste veröffentlichen, eine Auslosung starten, eine Wunschliste, eine Veranstaltung oder ein Konto löschen.',
    refusals: 'Die Ablehnungen',
    notFound:
      'Was das Werkzeug sucht, gibt es nicht, oder du kannst es nicht sehen.',
    notAllowed: 'Deine KI hat die Berechtigung nicht.',
    refused:
      'Die Anwendung würde es dir auch verweigern (eine schon vergebene Geschenkidee, die Obergrenze einer Wunschliste), mit einem Satz, der sagt, warum.',
    limit: 'Die Tagesgrenze ist erreicht.',
    paused: 'Die Administration hat die KIs ausgesetzt.',
  },
  tool: {
    whoami: {
      does: 'Dein Vorname, deine Sprache, ihre Berechtigungen.',
      example: '„Was kannst du hier tun?“',
    },
    list_my_lists: {
      does: 'Die Wunschlisten, die du führst, von diesem Jahr und davor, und wer jede sieht (Entwurf, die Mitglieder, alle mit dem Link).',
      example: '„Zeig mir meine Wunschlisten.“',
    },
    list_lists_shared_with_me: {
      does: 'Die Wunschlisten anderer, über deine Anlässe.',
      example: '„Welche Wunschlisten kann ich für Weihnachten ansehen?“',
    },
    get_list: {
      does: 'Eine ganze Wunschliste, und ob jede Geschenkidee frei oder vergeben ist.',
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
      does: 'Fügt eine Geschenkidee oder einen Titel hinzu.',
      example: '„Füge ein Laufrad für Zoé hinzu, drei Sterne.“',
    },
    update_line: {
      does: 'Ändert Text, Link oder Sterne.',
      example: '„Setz den Link des Ladens auf die Murmelbahn.“',
    },
    remove_line: {
      does: 'Entfernt eine Zeile.',
      example: '„Nimm die Filzstifte von meiner Wunschliste.“',
    },
    update_profile: {
      does: 'Ändert „Im Moment“, „Ich vermeide“, die Größen.',
      example: '„Notier, dass Léo Schuhgröße 31 hat.“',
    },
    claim_idea: {
      does: 'Hakt eine freie Geschenkidee in deinem Namen ab. 10 pro Tag.',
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
