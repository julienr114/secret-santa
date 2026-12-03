// The texts under the lines of the home and of an event
// (docs/spec/v3/lignes.md, ticket 112). No preposition before the name of
// an event: „auch: Chez Mamie“.
export default {
  dot: 'neu',
  santa: {
    notDrawn: 'Noch nicht ausgelost',
    envelope: 'Dein Umschlag wartet',
    revealedNew: 'Aufgedeckt · wer wen beschenkt hat',
    asked: 'Jemand bittet dich um Geschenkideen',
    receiverNews: 'Neue Geschenkideen warten auf dich',
    revealed: 'Aufgedeckt',
    knows: 'Du weißt, wen du beschenkst',
  },
  organiser: {
    prepare: 'Vorzubereiten',
    participants: {
      one: '{count} Teilnehmer',
      other: '{count} Teilnehmende',
    },
    done: 'Erledigt',
    someViewed: '{viewed} von {count} haben es entdeckt',
    allViewed: 'alle haben es entdeckt',
    revealed: 'Aufgedeckt',
    over: 'Beendet',
  },
  game: {
    titleSanta: 'Wer wichtelt für mich?',
    titleAll: 'Wer wichtelt für wen?',
    play: 'Du bist dran',
    until: 'bis {end}',
    played: 'Du hast getippt',
    answerDay: 'Auflösung am großen Tag',
    waiting: 'Auflösung am großen Tag',
    palmaresNew: 'Die Siegerehrung ist da',
    palmares: 'Die Siegerehrung',
  },
  list: {
    mine: 'Meine Wunschliste',
    anonymous: 'Eine Wunschliste',
    titled: '{title}',
    for: {
      one: 'Für {a}',
      two: 'Für {a} und {b}',
      three: 'Für {a}, {b} und {c}',
      more: {
        one: 'Für {a}, {b} und {count} weitere Person',
        other: 'Für {a}, {b} und {count} weitere',
      },
      me: 'Für mich',
      twoMe: 'Für {a} und mich',
      threeMe: 'Für {a}, {b} und mich',
    },
    of: {
      one: 'Die Wunschliste von {a}',
      two: 'Die Wunschliste von {a} und {b}',
      three: 'Die Wunschliste von {a}, {b} und {c}',
      more: {
        one: 'Die Wunschliste von {a}, {b} und {count} weiteren Person',
        other: 'Die Wunschliste von {a}, {b} und {count} weiteren',
      },
    },
    draft: 'Noch nicht veröffentlicht',
    empty: 'Noch keine Geschenkideen',
    ideas: { one: '{count} Geschenkidee', other: '{count} Geschenkideen' },
    ticked: {
      one: '{count} Geschenk abgehakt',
      other: '{count} Geschenke abgehakt',
    },
    alsoOne: 'auch: {name}',
    alsoMany: {
      one: 'auch in {count} weiteren Anlass',
      other: 'auch in {count} weiteren Anlässen',
    },
    offer: {
      one: 'Du schenkst {count} Geschenk',
      other: 'Du schenkst {count} Geschenke',
    },
    newIdeas: {
      one: '{count} neue Geschenkidee',
      other: '{count} neue Geschenkideen',
    },
  },
};
