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
    hint: 'Eine Datei, sofort: mein Profil, meine Events, meine Listen.',
    done: 'Datei heruntergeladen',
  },
  emails: {
    title: 'E-Mails',
    hint: 'Morgens eine Zusammenfassung. Alles stoppen geht auch hier.',
  },
  delete: {
    title: 'Konto löschen',
    hint: 'Meine Adresse und meine Listen werden gelöscht. In den Events bleibt nur mein Vorname, sonst nichts.',
    erased:
      'Gelöscht: meine Adresse, meine Listen, was ich abgehakt habe, was ich verfolge, meine Geräte.',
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
      'Under the Tree wird von einer Person gemacht, Julien, für seine Familien. Keine Werbung, keine Tracker, kein Verkauf. Hier steht alles, was die App weiß, und wer es sieht.',
    knows: 'Was die App weiß, und wer es sieht',
    rows: {
      name: {
        title: 'Dein Vorname und dein Symbol',
        text: 'Die Mitglieder deiner Events und alle, die eine Liste öffnen, auf der du stehst.',
      },
      email: {
        title: 'Deine E-Mail-Adresse',
        text: 'Die Organisatoren der Events, denen du beitrittst. Sie dient dazu, dich anzumelden und dich zu benachrichtigen.',
      },
      draw: {
        title: 'Wen du beschenkst',
        text: 'Nur du. Die Organisation sieht es nicht. Als letzter Ausweg kann sie ein Ergebnis ansehen, immer nur eines: Alle Mitglieder lesen es dann im Protokoll, mit dem betroffenen Vornamen. Sie kann die Auslosung auch für das ganze Event aufdecken, und das Protokoll sagt es.',
      },
      list: {
        title: 'Deine Wunschliste und deine Vorlieben',
        text: 'Wen du in „Wer sieht deine Liste?“ wählst: die Mitglieder eines Events oder nur die Person, die dich gezogen hat. Bei einem Link für alle jede Person, die den Link hat.',
      },
      ticks: {
        title: 'Was du auf einer Liste abhakst',
        text: 'Wer die Liste führt, sieht deinen Vornamen, oder „Anonym“, wenn du es wählst.',
      },
      journal: {
        title: 'Das Protokoll des Events',
        text: 'Alle Mitglieder: wer seinen Umschlag geöffnet hat, und wann. Nie, wer wen gezogen hat.',
      },
    },
    never: 'Nie verlangt: ein Passwort, eine Telefonnummer, dein Standort.',
    plainly: 'Was du wissen solltest, ohne Umschweife',
    key: 'Die Ergebnisse der Auslosung sind verschlüsselt, aber der Schlüssel liegt auf dem Server. Wer die App hostet, Julien, könnte sie technisch lesen. Er verpflichtet sich, es nicht zu tun.',
    admin:
      'Als Administrator sieht er die Konten: die Adresse, die Events, das Datum des letzten Besuchs.',
    added: 'Wenn dich jemand anderes hinzugefügt hat',
    addedText:
      'Die erste E-Mail sagt dir, wer und warum. Du kannst alle E-Mails mit einem Fingertipp ablehnen und verlangen, dass dein Vorname und deine Adresse entfernt werden.',
    children: 'Kinder',
    childrenText:
      'Eine Liste kann Vorname, Alter und Größen eines Kindes enthalten. Nur die Mitglieder der Events, in denen die Liste ist, sehen sie. Ist sie für alle offen, jede Person, die den Link hat: Wer sie führt, kann den Link ändern oder beenden. Suchmaschinen lesen keine Listen.',
    where: 'Wo die Daten liegen',
    whereText:
      'Bei zwei Dienstleistern und sonst nirgends: Cloudflare für die App und ihre Datenbank, Resend für den Versand der E-Mails.',
    whereNotify:
      'Wenn du Benachrichtigungen aktivierst, trägt der Dienst deines Telefons (Apple, Google, Mozilla) eine verschlüsselte Nachricht, die er nicht lesen kann.',
    howLong: 'Wie lange',
    howLongText:
      'Ein Konto ohne Besuch seit drei Jahren wird gelöscht, nach einer warnenden E-Mail. Von früheren Wichtelrunden bleibt nur, was verhindert, dass du wieder dieselbe Person ziehst.',
    rights: 'Deine Rechte',
    rightsText:
      'Du kannst jederzeit deine Daten herunterladen, dein Konto löschen und E-Mails ablehnen, unter „Mein Konto“. Für alles andere {link}: Julien antwortet innerhalb eines Monats.',
    rightsLink: 'schreib Julien',
    cnil: 'Wenn dir die Antwort nicht genügt, kannst du dich an die CNIL wenden, die französische Behörde für den Schutz personenbezogener Daten: {link}.',
    open: '„Meine Daten“ öffnen',
    legal: 'Impressum',
  },
  legal: {
    title: 'Impressum',
    publisher: 'Herausgeber',
    publisherText:
      'Under the Tree wird privat und ohne Gewinnabsicht von Julien herausgegeben. Kontakt: {link}.',
    host: 'Hosting',
    hostText:
      'Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, USA: die App und ihre Datenbank.',
    emails: 'E-Mail-Versand',
    emailsText: 'Resend, Inc., USA: der Versand der E-Mails der App.',
    data: 'Personenbezogene Daten',
    dataText: 'Alles steht auf der Seite „Deine Daten, im Klartext“.',
  },
  inactiveEmail: {
    subject: 'Dein Under-the-Tree-Konto wird gelöscht',
    intro: 'Seit drei Jahren hat sich niemand in dein Konto eingeloggt.',
    erase:
      'In 30 Tagen wird es gelöscht, mit deiner Adresse und deinen Listen. In den Events bleibt nur dein Vorname.',
    keep: 'Um es zu behalten, log dich bis dahin ein:',
    ignore: 'Sonst musst du nichts tun.',
  },
} satisfies Dict<typeof fr>;
