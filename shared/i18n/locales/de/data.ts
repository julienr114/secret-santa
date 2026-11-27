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
      'Under the Tree dient dazu, ein Wichteln zu organisieren (jede Person beschenkt eine ausgeloste Person) und Wunschlisten zu teilen. Ich bin Julien: Ich habe die App gemacht und hoste sie selbst. Keine Werbung, keine Tracker, nichts wird verkauft. Diese Seite sagt, was die App über dich speichert und wer es lesen kann. Du brauchst kein Konto, um sie zu lesen.',
    knows: 'Was die App speichert, und wer es lesen kann',
    rows: {
      name: {
        title: 'Dein Vorname und dein Icon',
        text: 'Die anderen Mitglieder der Veranstaltungen, in denen du bist, und die Personen, die eine Wunschliste öffnen, auf der du stehst.',
      },
      email: {
        title: 'Deine E-Mail-Adresse',
        text: 'Die Personen, die eine Veranstaltung organisieren, der du beitrittst. Sie dient dazu, dir deinen Anmeldelink und Wichtiges für dich zu schicken.',
      },
      draw: {
        title: 'Die Person, die du beschenkst',
        text: 'Nur du. Wer organisiert, sieht es nicht. Wenn wirklich etwas schiefgeht, kann diese Person ein einziges Ergebnis auf einmal ansehen: Alle Mitglieder lesen es dann im Protokoll der Veranstaltung, mit dem betroffenen Vornamen. Sie kann auch allen die ganze Auslosung zeigen, und das Protokoll sagt auch das.',
      },
      list: {
        title: 'Deine Wunschliste und deine Vorlieben',
        text: 'Nur die Personen, die du unter „Wer sieht deine Liste?“ gewählt hast: die Mitglieder einer Veranstaltung oder nur die Person, die dich gezogen hat. Wenn du die Liste für alle öffnest, kann jede Person mit dem Link sie lesen.',
      },
      ticks: {
        title: 'Was du auf der Liste von jemandem abhakst',
        text: 'Die Personen, die diese Liste führen, sehen deinen Vornamen oder „Anonym“, wenn du das lieber möchtest.',
      },
      journal: {
        title: 'Das Protokoll einer Veranstaltung',
        text: 'Alle Mitglieder können es lesen. Es sagt, wer seine Auslosung entdeckt hat und wann. Es sagt nie, wer wen gezogen hat.',
      },
    },
    never:
      'Ich frage nie nach einem Passwort, einer Telefonnummer oder deinem Standort.',
    plainly: 'Was dich stören könnte',
    key: 'Die Ergebnisse der Auslosung sind verschlüsselt, aber der Schlüssel liegt auf dem Server, den ich nutze. Technisch könnte ich sie also lesen. Ich verspreche, es nie zu tun.',
    admin:
      'Weil ich die App betreibe, sehe ich die Liste der Konten: die E-Mail-Adresse, die Veranstaltungen und das Datum des letzten Besuchs.',
    added: 'Wenn dich jemand hinzugefügt hat, ohne zu fragen',
    addedText:
      'Jemand kann deinen Vornamen oder deine Adresse eingegeben haben, um dich einzuladen. Dann sagt dir die erste E-Mail, wer es war und warum. Du kannst alle E-Mails von Under the Tree mit einem Tipp ablehnen und mich bitten, deinen Vornamen und deine Adresse zu löschen.',
    children: 'Kinder',
    childrenText:
      'Eine Wunschliste kann Vornamen, Alter und Größen eines Kindes enthalten. Nur die Mitglieder der Veranstaltungen, in denen die Liste vorkommt, sehen sie. Ist die Liste für alle offen, sieht sie jede Person mit dem Link: Wer die Liste führt, kann den Link ändern oder schließen. Suchmaschinen lesen keine Listen.',
    where: 'Wo deine Daten liegen',
    whereText:
      'Bei zwei Diensten und sonst nirgends: Cloudflare, das die App betreibt und ihre Datenbank speichert, und Resend, das die E-Mails verschickt.',
    whereNotify:
      'Wenn du Benachrichtigungen auf deinem Telefon einschaltest, transportiert sie der Dienst deines Telefons (Apple, Google oder Mozilla). Er sieht nur eine verschlüsselte Nachricht, die er nicht lesen kann.',
    howLong: 'Wie lange',
    howLongText:
      'Ein Konto, in dem sich drei Jahre lang niemand angemeldet hat, wird gelöscht, nach einer E-Mail, die dich warnt. Von früheren Wichteln behalte ich nur, was verhindert, dass du Jahr für Jahr dieselbe Person ziehst.',
    rights: 'Deine Rechte',
    rightsText:
      'Unter „Mein Konto“ kannst du jederzeit deine Daten herunterladen, dein Konto löschen oder E-Mails ablehnen. Für alles andere: {link}. Ich antworte innerhalb eines Monats.',
    rightsLink: 'schreib mir',
    cnil: 'Wenn dir meine Antwort nicht genügt, kannst du dich an die CNIL wenden, die französische Behörde für den Schutz personenbezogener Daten: {link}.',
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
