import type fr from '../fr/notify';
import type { Dict } from '../../types';

export default {
  reminder: {
    subject: 'Der große Tag naht',
    body: '{edition} ist am {date}.',
    missing: {
      one: '{count} Person hat ihren Umschlag noch nicht geöffnet: {names}.',
      other:
        '{count} Personen haben ihren Umschlag noch nicht geöffnet: {names}.',
    },
    next: 'Du kannst ihnen ihren Link im Wichteln erneut senden.',
  },
  hello: 'Hallo {firstName},',
  helloNoName: 'Hallo,',
  settings: 'Diese Einstellung ändern',
  foot: {
    first:
      'Was die App über dich weiß: deinen Vornamen und diese Adresse. Sonst nichts.',
    firstBy:
      'Was die App über dich weiß: deinen Vornamen und diese Adresse, angegeben von {name}. Sonst nichts.',
    stopAsk: 'Du willst diese E-Mails nicht?',
    stop: 'Keine E-Mails mehr von Under the Tree erhalten',
    reportAsk: 'Kommt dir diese E-Mail seltsam vor?',
    reportAskBy: 'Du kennst {name} nicht?',
    report: 'Diese E-Mail melden',
    data: 'Was die App mit deinen Daten macht',
  },
  capWarning: {
    subject: {
      day: 'Under the Tree: 70 % der E-Mails von heute',
      month: 'Under the Tree: 70 % der E-Mails dieses Monats',
    },
    body: {
      day: '{used} E-Mails heute gesendet, von {cap}.',
      month: '{used} E-Mails diesen Monat gesendet, von {cap}.',
    },
    next: 'Bei 100 % des Monats werden E-Mails von selbst ausgesetzt, außer Anmeldelinks.',
  },
  unfollow: 'Einer Wunschliste nicht mehr folgen',
  news: {
    subject: {
      envelope: 'Dein Umschlag wartet auf dich',
      ticked: {
        one: '{count} Geschenk wurde auf deiner Wunschliste abgehakt',
        other: '{count} Geschenke wurden auf deiner Wunschliste abgehakt',
      },
      tickedOthers: {
        one: '{count} weiteres Geschenk wurde auf deiner Wunschliste abgehakt',
        other:
          '{count} weitere Geschenke wurden auf deiner Wunschliste abgehakt',
      },
      joined_gift: '{name} beteiligt sich an deinem Gemeinschaftsgeschenk',
      revealed: 'Die Auslosung ist aufgedeckt',
      palmares: 'Die Siegerehrung des Spiels ist da',
      joined: '{name} hat sich über den Link angemeldet',
      wrong_link: 'jemand anderes als {name} hat den Link geöffnet',
      all_viewed: 'Alle haben ihre Auslosung gesehen',
      santa_added: '{name} hat dich zum Wichteln hinzugefügt',
      list_shared: '{name} hat die eigene Wunschliste für dich veröffentlicht',
      game_open: 'Du bist dran beim Spiel',
      followed_ideas: {
        one: '{count} neue Geschenkidee für {name}',
        other: '{count} neue Geschenkideen für {name}',
      },
      followed_ideasOthers: {
        one: '{count} weitere neue Geschenkidee für {name}',
        other: '{count} weitere neue Geschenkideen für {name}',
      },
      followed_ideasList: {
        one: '{count} neue Geschenkidee auf der Wunschliste',
        other: '{count} neue Geschenkideen auf der Wunschliste',
      },
      followed_ideasListOthers: {
        one: '{count} weitere neue Geschenkidee auf der Wunschliste',
        other: '{count} weitere neue Geschenkideen auf der Wunschliste',
      },
      followed_person: '{name} steht auf der Wunschliste',
      link_stopped: 'der öffentliche Link von {name} wurde gestoppt',
    },
    footer: 'Eine E-Mail für jede Neuigkeit.',
  },
  summary: {
    subject: {
      one: 'Under the Tree: {count} Neuigkeit seit gestern',
      other: 'Under the Tree: {count} Neuigkeiten seit gestern',
    },
    intro: 'Das wartet auf dich.',
    openParty: 'App öffnen',
    openList: 'Wunschliste öffnen',
    footer: 'Nur eine Zusammenfassung am Tag, und nur wenn es Neues gibt.',
  },
} satisfies Dict<typeof fr>;
