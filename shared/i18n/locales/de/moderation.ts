// Ticket 132: Seite melden, Entscheidungen der Administration, E-Mails mit
// der Begründung, Nutzungsregeln. Die Texte lässt Julien vor der
// Veröffentlichung der öffentlichen Seiten gegenlesen: keine Rechtsberatung.
import type fr from '../fr/moderation';
import type { Dict } from '../../types';

export default {
  report: {
    title: 'Diese Seite melden',
    contextList: 'Die Wunschliste „{name}“',
    contextParty: 'Das Event „{name}“',
    intro: 'Sag uns, was nicht stimmt. Eine Person liest jede Meldung.',
    reasonLabel: 'Was nicht stimmt',
    reasons: {
      illegal: 'Ein illegaler Inhalt',
      harassment: 'Belästigung, Beleidigungen',
      privacy: 'Angaben über mich oder ein Kind, ohne Einverständnis',
      scam: 'Betrug, Werbung',
      other: 'Etwas anderes',
    },
    message: 'Ein paar Worte (freiwillig)',
    messageHint: 'Wird nur von der Administration der App gelesen.',
    email: 'Deine E-Mail-Adresse (freiwillig)',
    emailPlaceholder: 'um die Antwort zu erhalten',
    emailHint:
      'Sie dient nur dazu, dir zu antworten. Wer die Seite geschrieben hat, sieht sie nicht und weiß nicht, wer gemeldet hat.',
    send: 'Meldung senden',
    rules: 'Die Nutzungsregeln',
    foot: 'Melden',
    doneTitle: 'Meldung erhalten',
    done: 'Danke. Die Administration liest sie und entscheidet: so lassen, die Seite unzugänglich machen oder das Konto sperren.',
    doneAck:
      'Du hast deine Adresse angegeben: du erhältst eine Empfangsbestätigung, dann die Entscheidung.',
    danger:
      'Bei unmittelbarer Gefahr warte nicht auf unsere Antwort: ruf die 110 oder die 112 an.',
  },
  admin: {
    title: 'Meldungen',
    intro:
      'Die neuesten zuerst. Bei einer einfachen Meldung wird nichts gelöscht.',
    open: 'Zu bearbeiten',
    done: 'Bearbeitet',
    none: 'Keine Meldung.',
    footer: 'Ein Jahr aufbewahrt, mit der getroffenen Entscheidung.',
    fresh: 'Neu',
    count: '{count} Meldungen',
    others: '{count} weitere Meldungen zum selben Konto',
    kindList: 'Wunschliste „{name}“',
    kindParty: 'Event „{name}“',
    when: '{reason} · {date}',
    status: {
      closed: 'Abgeschlossen',
      link_stopped: 'Link gestoppt',
      emails_cut: 'E-Mails abgeschaltet',
      account_suspended: 'Konto gesperrt',
      list_deleted: 'Wunschliste gelöscht',
    },
    sentence: 'Meldung · {date}',
    reported: 'Was gemeldet wird',
    withReply:
      'Von jemandem, der seine Adresse angegeben hat: eine Antwort wird gesendet.',
    withoutReply: 'Von jemandem ohne angegebene Adresse.',
    page: 'Die Seite',
    heldBy: 'Geführt von {name}',
    ownerMeta: 'Konto erstellt am {date} · {history}',
    noHistory: 'zuvor keine Meldung',
    history: 'zuvor {count} Meldungen',
    ownerGone: 'Konto gelöscht',
    viewList: 'Die Wunschliste ansehen, wie der Link sie zeigt',
    decision: 'Deine Entscheidung',
    decisions: {
      close: 'Abschließen: nichts zu entfernen',
      stop_link: 'Den öffentlichen Link dieser Wunschliste stoppen',
      cut_emails: 'Die E-Mails dieses Events abschalten',
      suspend: 'Das Konto von {name} sperren',
      delete_list: 'Die Wunschliste löschen',
    },
    reasonLabel: 'Die Begründung, gesendet an {name}',
    reasonHint:
      '{name} erhält die Begründung, die betroffene Regel und wie man widerspricht. Nie den Namen der meldenden Person.',
    submit: {
      close: 'Abschließen',
      stop_link: 'Link stoppen und informieren',
      cut_emails: 'E-Mails abschalten und informieren',
      suspend: 'Konto sperren und informieren',
      delete_list: 'Wunschliste löschen und informieren',
    },
    reversible:
      'Nichts wird gelöscht: die Wunschliste bleibt bei ihrem Autor, ihr Link funktioniert nicht mehr. Du kannst die Entscheidung zurücknehmen.',
    irreversible:
      'Die Wunschliste, ihre Geschenkideen und ihre Häkchen gehen für alle verloren, ohne Rückweg. Wer sie führt, bekommt eine E-Mail.',
    reversibleParty:
      'Nichts wird gelöscht: das Event bleibt, seine Organisierenden senden keine E-Mails mehr. Du kannst die Entscheidung zurücknehmen.',
    decidedOn: 'Entschieden am {date}: {status}',
    reopen: 'Entscheidung zurücknehmen',
    saved: 'Entscheidung gespeichert',
    reopened: 'Meldung wieder geöffnet',
    noContact:
      'Ohne Kontaktadresse in der Konfiguration sagt die E-Mail, warum, aber nicht, wie man widerspricht.',
  },
  rules: {
    illegal: {
      title: 'Nichts Illegales',
      text: 'Keine Drohungen, keine Hassinhalte, nichts, was das Gesetz verbietet.',
    },
    harassment: {
      title: 'Keine Belästigung',
      text: 'Man fügt niemanden hinzu, um ihn zu ärgern, und schreibt nichts Verletzendes.',
    },
    others: {
      title: 'Keine Angaben über andere ohne ihr Einverständnis',
      text: 'Ein Vorname genügt. Bei einem Kind entscheidet ein Elternteil.',
    },
    advertising: {
      title: 'Keine Werbung, keine Akquise',
      text: 'Die App ist kein Werkzeug zum Versenden von E-Mails. Es gibt Schutzvorkehrungen: drei Wichteln gleichzeitig pro Konto, 30 Mitglieder pro Veranstaltung. Jede empfangende Person kann E-Mails mit einem Klick ablehnen oder eine Nachricht melden.',
    },
    sensitive: {
      title: 'Keine sensiblen Daten',
      text: 'Gesundheit, Meinungen, Religion: das gehört nicht in eine Wunschliste.',
    },
    other: {
      title: 'Die Nutzungsregeln',
      text: 'Was die App nicht akzeptiert.',
    },
  },
  email: {
    greeting: 'Hallo {name},',
    greetingNoName: 'Hallo,',
    subject: {
      stop_link:
        'Der öffentliche Link deiner Wunschliste „{name}“ wurde gestoppt',
      cut_emails: 'Die E-Mails deines Events „{name}“ sind abgeschaltet',
      suspend: 'Dein Under-the-Tree-Konto wurde gesperrt',
    },
    intro: {
      stop_link:
        'Nach einer Meldung hat die Administration von Under the Tree den öffentlichen Link deiner Wunschliste „{name}“ gestoppt.',
      cut_emails:
        'Nach einer Meldung hat die Administration von Under the Tree die E-Mails deines Events „{name}“ abgeschaltet.',
      suspend:
        'Nach einer Meldung hat die Administration von Under the Tree dein Konto gesperrt.',
    },
    reason: 'Die Begründung: {reason}',
    rule: 'Die Regel: „{rule}“ (die Nutzungsregeln: {link}).',
    ruleNoLink: 'Die Regel: „{rule}“.',
    change: {
      stop_link:
        'Was sich ändert: der Link der Wunschliste funktioniert nicht mehr. Die Wunschliste, ihre Geschenkideen und ihre Häkchen gehören weiter dir. Nichts wird gelöscht.',
      cut_emails:
        'Was sich ändert: die E-Mails, die Organisierende von diesem Event senden, gehen nicht mehr raus. Das Event und seine Daten sind weiter da. Nichts wird gelöscht.',
      suspend:
        'Was sich ändert: du kannst dich nicht mehr anmelden. Deine Daten sind weiter da. Nichts wird gelöscht.',
    },
    reopen:
      'Damit es weitergeht: entferne, was problematisch ist, und antworte dann auf diese E-Mail.',
    contest:
      'Du bist nicht einverstanden? Antworte auf diese E-Mail und erkläre warum: eine Person liest die Entscheidung erneut.',
    signature: 'Under the Tree',
    ack: {
      subject: 'Wir haben deine Meldung erhalten',
      body: 'Danke: deine Meldung ist angekommen. Die Administration von Under the Tree liest sie und entscheidet. Die Entscheidung erhältst du an diese Adresse.',
    },
    answer: {
      subject: 'Was nach deiner Meldung entschieden wurde',
      close:
        'Die Administration hat deine Meldung gelesen und nichts zu entfernen gefunden. Sie ist abgeschlossen.',
      stop_link:
        'Die Administration hat deine Meldung gelesen und den öffentlichen Link der Seite gestoppt.',
      cut_emails:
        'Die Administration hat deine Meldung gelesen und die E-Mails des Events abgeschaltet.',
      suspend:
        'Die Administration hat deine Meldung gelesen und das Konto ihres Autors gesperrt.',
      delete_list:
        'Die Administration hat deine Meldung gelesen und die Wunschliste gelöscht.',
      thanks: 'Danke, dass du uns Bescheid gegeben hast.',
    },
  },
  sharing: {
    stopped: 'Öffentlicher Link gestoppt',
    stoppedBy: 'Von der Administration gestoppt',
    rules: 'Die Nutzungsregeln',
    contest: 'Widersprechen',
  },
  usage: {
    title: 'Die Nutzungsregeln',
    intro:
      'Under the Tree dient dazu, Geschenke auszulosen und Wunschlisten zu führen, unter Leuten, die sich kennen. Es ist kostenlos und ohne Werbung.',
    not: 'Was hier nicht hingehört',
    emails: 'E-Mail-Adressen',
    emailsText:
      'Füge nur Leute hinzu, die du kennst und die damit rechnen. Jeder kann E-Mails mit einem Klick ablehnen, am Ende jeder einzelnen.',
    wrong: 'Wenn etwas nicht stimmt',
    wrongText:
      'Jede über einen Link geöffnete Seite hat einen Link „Melden“. Ich lese jede Meldung selbst. Je nach Fall lasse ich die Seite stehen, sperre sie oder setze das Konto aus. Die Person, die geschrieben hat, erhält den Grund und kann widersprechen.',
    wrongNobody:
      'Ich lese weder deine Wunschlisten noch deine Wichteln, um sie zu überwachen: Ich handle nur auf eine Meldung hin.',
    owe: 'Was die App dir schuldet, und was nicht',
    oweText:
      'Ich gebe mein Bestes, damit die App funktioniert und erreichbar bleibt. Aber wie jeder Online-Dienst kann sie ausfallen, sich ändern oder eingestellt werden. Wenn das passiert, tue ich, was ich kann, um dich zu warnen und dir deine Daten zurückzugeben.',
    age: 'Kinder',
    ageText:
      'Ein Konto kannst du ab 15 Jahren allein anlegen. Das Profil eines Kindes wird von einem Elternteil angelegt und geführt, das dafür verantwortlich ist.',
    write: 'Schreib uns',
    writeText: 'Eine einzige Adresse für alles: {address}',
    data: 'Deine Daten, im Klartext',
    legal: 'Impressum',
    updated: 'Aktualisiert am 26. November 2026.',
  },
  signup: {
    accept: 'Mit der Erstellung deines Kontos akzeptierst du {link}.',
    rules: 'die Nutzungsregeln',
  },
} satisfies Dict<typeof fr>;
