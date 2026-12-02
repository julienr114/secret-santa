// Ticket 202 (V3AdminCompteListes, V3AdminListe, V3AdminListeSupprimer,
// V3AdminSignalementSupprimer): the gift lists in the administration, and
// the deletion of one by the super-admin, with the reason its holders read.
export default {
  section: 'Listes de cadeaux',
  and: 'et',
  ideas: {
    one: '{count} idée de cadeau',
    other: '{count} idées de cadeaux',
  },
  with: 'tenue avec {names}',
  kicker: 'Administration · liste de cadeaux',
  meta: 'Créée le {date} · {sharing}',
  stage: {
    draft: 'brouillon',
    members: 'membres de {names}',
    link: 'quiconque a le lien',
  },
  brief: 'En bref',
  heldBy: 'Tenue par',
  visibleIn: 'Visible dans',
  visibleCount: {
    one: '{names} · {count} personne',
    other: '{names} · {count} personnes',
  },
  ticked: {
    one: '{count} déjà cochée',
    other: '{count} déjà cochées',
  },
  seeSection: 'Voir',
  see: 'Voir la liste de cadeaux telle que ses membres la voient',
  deleteSection: 'Supprimer',
  delete: {
    row: 'Supprimer la liste de cadeaux',
    help: 'Pour tout le monde, sans retour',
    title: 'Supprimer « {title} » ?',
    lostIdea: {
      one: 'Son idée de cadeau',
      other: 'Ses {count} idées de cadeaux',
    },
    lostTicked: {
      one: 'le cadeau coché',
      other: 'les {count} cadeaux cochés',
    },
    lostBoth: '{ideas} et {ticked} seront perdus pour tout le monde.',
    lostIdeas: {
      one: 'Son idée de cadeau sera perdue pour tout le monde.',
      other: 'Ses {count} idées de cadeaux seront perdues pour tout le monde.',
    },
    lostNothing: 'La liste de cadeaux sera perdue pour tout le monde.',
    told: {
      one: '{names} recevra un email.',
      other: '{names} recevront un email.',
    },
    reason: 'La raison, envoyée à {names}',
    confirm: 'Supprimer',
    done: 'Liste de cadeaux supprimée',
  },
  email: {
    subject: 'Ta liste de cadeaux « {name} » a été supprimée',
    intro:
      'L’administrateur d’Under the Tree a supprimé la liste de cadeaux « {name} ».',
    change:
      'Ce qui change : la liste de cadeaux, ses idées de cadeaux, ses coches et son lien sont supprimés pour tous ceux qui la tiennent. Rien ne peut être rétabli.',
    contact:
      'Une question, ou tu n’es pas d’accord ? Écris à {address} : une personne relira la décision.',
  },
};
