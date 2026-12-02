// Ticket 131 (README 22.26): « Meine Daten », « Konto löschen » und die
// E-Mail, die vor der Löschung warnt. Texte von Julien zu lesen, bevor die
// öffentlichen Seiten erscheinen.
import type fr from '../fr/data';
import type { Dict } from '../../types';

export default {
  title: 'Meine Daten',
  eyebrow: 'Mein Konto',
  know: {
    title: 'Was die App über mich weiß',
    hint: 'Und wer es sieht, im Klartext.',
  },
  download: {
    title: 'Meine Daten herunterladen',
    hint: 'Eine Datei, sofort: mein Profil, meine Events, meine Wunschlisten.',
    done: 'Datei heruntergeladen',
  },
  emails: {
    title: 'E-Mails',
    hint: 'Morgens eine Zusammenfassung. Alles stoppen geht auch hier.',
  },
  delete: {
    title: 'Konto löschen',
    hint: 'Meine Adresse und meine Wunschlisten werden gelöscht. In den Events bleibt nur mein Vorname, sonst nichts.',
    erased:
      'Gelöscht: meine Adresse, meine Wunschlisten, was ich abgehakt habe, was ich verfolge, meine Geräte.',
    kept: 'In den Events bleibt mein Vorname, ohne Adresse und Symbol. Die Auslosungen der anderen ändern sich nicht.',
    word: 'löschen',
    wordLabel: 'Zur Bestätigung schreib „{word}“',
    confirm: 'Konto löschen',
    done: 'Dein Konto ist gelöscht',
    lastOrganiser:
      '{parties}: Du organisierst als einzige Person. Übergib die Organisation zuerst an jemand anderen.',
  },
  contact: 'Eine Frage? {link}: Julien antwortet innerhalb eines Monats.',
  contactLink: 'Schreib Julien',
  cnil: 'Wenn dir die Antwort nicht genügt, kannst du dich an die CNIL wenden: {link}.',
  cnilLink: 'cnil.fr',
  // « Deine Daten, im Klartext » und « Impressum »: öffentlich, nur mit der
  // Kontaktadresse in der Konfiguration sichtbar. VON JULIEN ZU LESEN,
  // bevor sie erscheinen (seine Lesung, nicht die eines Juristen).
  privacy: {
    title: 'Deine Daten, im Klartext',
    intro:
      'Under the Tree dient dazu, ein Wichteln zu organisieren und Wunschlisten zu teilen. Die App wird von einer einzigen Person gemacht: von mir, Julien, aus Spaß als Entwickler und um zu zeigen, was ich kann. Das Ziel ist weder, Geld zu verdienen, noch, Daten zu sammeln: keine Werbung, keine Tracker, nichts wird verkauft. Hier steht, was die App über dich speichert und wer es sieht.',
    knows: 'Was sie speichert, und wer es sieht',
    rows: {
      name: {
        title: 'Dein Vorname und dein Icon',
        text: 'Gesehen von den anderen Mitgliedern deiner Veranstaltungen.',
      },
      email: {
        title: 'Deine E-Mail-Adresse',
        text: 'Gesehen von den Personen, die die Veranstaltungen organisieren, denen du beitrittst. Sie dient zur Anmeldung.',
      },
      draw: {
        title: 'Wen du beschenkst',
        text: 'Gesehen nur von dir. Nicht einmal die Person, die organisiert: Als letzte Möglichkeit kann sie ein Ergebnis nach dem anderen ansehen. Das Protokoll sagt es dann allen Mitgliedern, mit dem betroffenen Vornamen, aber ohne das Ergebnis.',
      },
      list: {
        title: 'Deine Wunschliste',
        text: 'Nur von dir gesehen, solange sie ein Entwurf ist. Veröffentlicht, von den Mitgliedern ihrer Anlässe oder, wenn du es willst, von jeder Person mit dem Link.',
      },
      ticks: {
        title: 'Was du auf den Wunschlisten anderer abhakst',
        text: 'Dein Vorname wird von der Person gesehen, die die Wunschliste führt, außer du wählst „Anonym“.',
      },
      journal: {
        title: 'Das Protokoll einer Veranstaltung',
        text: 'Gesehen von allen Mitgliedern: wer seine Auslosung entdeckt hat, und wann. Nie, wer wen gezogen hat.',
      },
    },
    never: 'Nie ein Passwort, eine Telefonnummer oder ein Standort.',
    plainly: 'Meine Rolle',
    key: 'Ich betreibe den Server. Die Ergebnisse der Auslosungen sind verschlüsselt, aber der Schlüssel liegt auf diesem Server: Ich könnte sie lesen. Ich tue es nicht. Ich sehe auch die Liste der Konten: Adresse, Veranstaltungen, letzter Besuch.',
    added: 'Wenn dich jemand hinzugefügt hat',
    addedText:
      'Die erste E-Mail sagt dir, wer es war und warum. Du kannst alle unsere E-Mails mit einem Tipp ablehnen und mich bitten, deinen Vornamen und deine Adresse zu löschen.',
    children: 'Kinder',
    childrenText:
      'Eine Wunschliste kann Vornamen, Alter und Größen eines Kindes enthalten. Nur die Mitglieder der betroffenen Veranstaltungen sehen sie, oder jede Person mit dem Link, wenn die Wunschliste für alle offen ist. Dieser Link lässt sich ändern oder schließen. Suchmaschinen lesen keine Wunschlisten.',
    where: 'Wo die Daten liegen',
    whereText:
      'Cloudflare hostet die App und ihre Datenbank, Resend verschickt die E-Mails. Beide Unternehmen sind amerikanisch.',
    whereNotify:
      'Bei Benachrichtigungen transportiert der Dienst deines Telefons (Apple, Google oder Mozilla) eine verschlüsselte Nachricht, die er nicht lesen kann.',
    whereAssistant:
      'Wenn du eine KI verbindest, erhält sie, was sie liest: Vornamen und Alter deiner Leute, deine Geschenkideen. Nie ein Ergebnis der Auslosung.',
    howLong: 'Wie lange',
    howLongText:
      'Drei Jahre ohne Anmeldung: Dein Konto wird gelöscht, nach einer E-Mail zur Warnung. Von einem früheren Wichteln behalte ich nur, was verhindert, dass du dieselbe Person nochmal ziehst.',
    rights: 'Deine Rechte',
    rightsText:
      'Unter „Mein Konto“ lädst du deine Daten herunter, löschst dein Konto oder lehnst E-Mails ab. Alles andere: {link}, ich antworte innerhalb eines Monats.',
    rightsLink: 'schreib mir',
    cnil: 'Wenn dir meine Antwort nicht genügt, kannst du dich an die CNIL wenden, die französische Datenschutzbehörde: {link}.',
    basis: 'Auf welcher Grundlage',
    basisText:
      'Konto, Wunschlisten und Auslosungen: Ich verarbeite sie, weil sie für den Dienst nötig sind, den du nutzt (Rechtsgrundlage: Erfüllung des Dienstes). Sicherheit, Missbrauchsbekämpfung und der Verlauf, der verhindert, dass du dieselbe Person nochmal ziehst: Das ist mein berechtigtes Interesse, die App am Laufen zu halten.',
    open: '„Meine Daten“ öffnen',
    legal: 'Impressum',
  },
  legal: {
    title: 'Impressum',
    publisher: 'Herausgeber',
    publisherText:
      'Under the Tree wird nicht beruflich und ohne Gewinnabsicht herausgegeben. Der Herausgeber hat dem Hoster seine Identität mitgeteilt, was das Gesetz erlaubt, um anonym zu bleiben. Kontakt: {link}.',
    host: 'Hosting',
    hostText:
      'Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, USA: die App und ihre Datenbank.',
    emails: 'E-Mail-Versand',
    emailsText:
      'Resend (Plus Five Five, Inc.), USA: der Versand der E-Mails der App.',
    data: 'Personenbezogene Daten',
    dataText: 'Alles steht auf der Seite „Deine Daten, im Klartext“.',
  },
  inactiveEmail: {
    subject: 'Dein Under-the-Tree-Konto wird gelöscht',
    intro: 'Seit drei Jahren hat sich niemand in dein Konto eingeloggt.',
    erase:
      'In 30 Tagen wird es gelöscht, mit deiner Adresse und deinen Wunschlisten. In den Events bleibt nur dein Vorname.',
    keep: 'Um es zu behalten, log dich bis dahin ein:',
    ignore: 'Sonst musst du nichts tun.',
  },
} satisfies Dict<typeof fr>;
