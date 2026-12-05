import { describe, expect, it } from 'vitest';
import {
  gonePathOf,
  isTabPage,
  hintsPathOf,
  listsPathOf,
  invitationPathOf,
  partyPathOf,
  pastPathOf,
  tabOf,
} from './navigation';

describe('invitationPathOf', () => {
  it('sends the old invitation link of an event and its word to its members', () => {
    expect(invitationPathOf('/e/famille/invitation')).toBe(
      '/e/famille/membres',
    );
    expect(invitationPathOf('/e/famille/invitation/')).toBe(
      '/e/famille/membres',
    );
    expect(invitationPathOf('/e/famille/invitation/mot')).toBe(
      '/e/famille/membres',
    );
  });

  it('sends « Nouvelle personne » to its members, nobody being added to an event', () => {
    expect(invitationPathOf('/e/famille/membres/nouvelle')).toBe(
      '/e/famille/membres',
    );
    expect(invitationPathOf('/e/famille/membres/p1')).toBeNull();
  });

  it('leaves the other pages, and the link of a Secret Santa, alone', () => {
    expect(invitationPathOf('/e/famille/membres')).toBeNull();
    expect(
      invitationPathOf('/admin/famille/editions/e1/invitation'),
    ).toBeNull();
    expect(invitationPathOf('/invitation/abc')).toBeNull();
  });
});

describe('partyPathOf', () => {
  it('sends the pages of a group to its party', () => {
    expect(partyPathOf('/admin/famille')).toBe('/e/famille');
    expect(partyPathOf('/admin/famille/')).toBe('/e/famille');
    expect(partyPathOf('/admin/famille/personnes')).toBe('/e/famille/membres');
    expect(partyPathOf('/admin/famille/personnes/p1')).toBe(
      '/e/famille/membres/p1',
    );
    expect(partyPathOf('/admin/famille/invitation/mot')).toBe(
      '/e/famille/membres',
    );
    expect(partyPathOf('/admin/famille/reglages')).toBe('/e/famille/reglages');
  });

  it('sends the addresses of before ticket 102 from /f to /e', () => {
    expect(partyPathOf('/f/famille')).toBe('/e/famille');
    expect(partyPathOf('/f/famille/membres/p1')).toBe('/e/famille/membres/p1');
    expect(partyPathOf('/f/nouvelle')).toBe('/e/nouvelle');
    expect(partyPathOf('/f')).toBe('/e');
  });

  it('leaves the editions, the administration and the rest alone', () => {
    expect(partyPathOf('/admin/famille/editions/e1')).toBeNull();
    expect(partyPathOf('/admin')).toBeNull();
    expect(partyPathOf('/admin/comptes')).toBeNull();
    expect(partyPathOf('/admin/groupes/nouveau')).toBeNull();
    expect(partyPathOf('/listes')).toBeNull();
  });
});

describe('tabOf', () => {
  it('puts every screen under « Accueil », a group included', () => {
    expect(tabOf('/')).toBe('home');
    expect(tabOf('/listes/l1')).toBe('home');
    expect(tabOf('/p/abc')).toBe('home');
    expect(tabOf('/admin/famille')).toBe('home');
    expect(tabOf('/admin/famille/editions/e1')).toBe('home');
  });

  it('gives « Quoi de neuf » and the super-admin’s pages their tab', () => {
    expect(tabOf('/quoi-de-neuf')).toBe('news');
    expect(tabOf('/admin')).toBe('admin');
    expect(tabOf('/admin/comptes')).toBe('admin');
    expect(tabOf('/admin/groupes/nouveau')).toBe('admin');
    expect(tabOf('/admin/guide-de-style')).toBe('admin');
  });
});

describe('hintsPathOf', () => {
  it('sends « Mes pistes », its pages and « Mes souhaits » to my list', () => {
    expect(hintsPathOf('/p/abc/pistes')).toBe('/p/abc/liste');
    expect(hintsPathOf('/p/abc/pistes/question')).toBe('/p/abc/liste');
    expect(hintsPathOf('/p/abc/souhaits')).toBe('/p/abc/liste');
  });

  it('leaves the rest of the personal page alone', () => {
    expect(hintsPathOf('/p/abc')).toBeNull();
    expect(hintsPathOf('/p/abc/journal')).toBeNull();
    expect(hintsPathOf('/p/abc/pistesx')).toBeNull();
  });
});

describe('pastPathOf', () => {
  it('sends « Tirages passés » to « Les événements passés »', () => {
    expect(pastPathOf('/tirages-passes')).toBe('/evenements-passes');
    expect(pastPathOf('/evenements-passes')).toBeNull();
  });
});

describe('listsPathOf', () => {
  it('sends the page of the old tab « Listes » home', () => {
    expect(listsPathOf('/listes')).toBe('/');
    expect(listsPathOf('/listes/')).toBe('/');
  });

  it('leaves the lists themselves where they are', () => {
    expect(listsPathOf('/listes/l1')).toBeNull();
    expect(listsPathOf('/listes/nouvelle')).toBeNull();
    expect(listsPathOf('/l/abc')).toBeNull();
  });
});

describe('gonePathOf', () => {
  it('leads the pages nothing replaces to the nearest', () => {
    expect(gonePathOf('/demande')).toBe('/');
    expect(gonePathOf('/admin/demandes')).toBe('/admin');
    expect(gonePathOf('/admin/demandes/r1')).toBe('/admin');
    expect(gonePathOf('/e/famille/reglages/mot')).toBe('/e/famille');
  });

  it('leads the settings of an event to « Organiser », where they are now (ticket 207)', () => {
    expect(gonePathOf('/e/famille/reglages')).toBe('/e/famille');
    expect(gonePathOf('/e/famille/reglages/')).toBe('/e/famille');
    expect(gonePathOf('/e/famille/reglages/date')).toBeNull();
    expect(gonePathOf('/e/famille/reglages/organisateur')).toBeNull();
  });

  it('leads the settings of the link of a Secret Santa to « Inviter » (ticket 244)', () => {
    const inviter = '/admin/famille/editions/e1/inviter';
    expect(gonePathOf('/admin/famille/editions/e1/invitation')).toBe(inviter);
    expect(gonePathOf('/admin/famille/editions/e1/invitation/date')).toBe(
      inviter,
    );
    expect(gonePathOf('/admin/famille/editions/e1/invitation/mot')).toBe(
      inviter,
    );
    expect(gonePathOf(inviter)).toBeNull();
  });

  it('leads « Inviter quelqu’un » and the message of a list to the list (ticket 139)', () => {
    expect(gonePathOf('/listes/l1/inviter')).toBe('/listes/l1');
    expect(gonePathOf('/listes/l1/inviter/email')).toBe('/listes/l1');
    expect(gonePathOf('/listes/l1/inviter/reprendre')).toBe('/listes/l1');
    expect(gonePathOf('/listes/l1/message')).toBe('/listes/l1');
    expect(gonePathOf('/listes/l1')).toBeNull();
    expect(gonePathOf('/listes/l1/titulaires')).toBeNull();
  });

  it('leaves the other pages', () => {
    expect(gonePathOf('/e/famille')).toBeNull();
    expect(gonePathOf('/demandes')).toBeNull();
    expect(gonePathOf('/admin/comptes')).toBeNull();
  });

  it('takes the word of a group to its event in two steps', () => {
    const moved = partyPathOf('/admin/famille/reglages/mot');
    expect(moved).toBe('/e/famille/reglages/mot');
    expect(gonePathOf(moved ?? '')).toBe('/e/famille');
  });
});

describe('the reported sends (ticket 130)', () => {
  it('stay a page of the super-admin, not an event', () => {
    expect(partyPathOf('/admin/envois-signales')).toBeNull();
    expect(tabOf('/admin/envois-signales')).toBe('admin');
  });
});

describe('the reports (ticket 132)', () => {
  it('stay a page of the super-admin, not an event', () => {
    expect(partyPathOf('/admin/signalements')).toBeNull();
    expect(partyPathOf('/admin/signalements/abc')).toBeNull();
    expect(tabOf('/admin/signalements')).toBe('admin');
  });
});

describe('the gift lists of the administration (ticket 202)', () => {
  it('stay a page of the super-admin, not an event', () => {
    expect(partyPathOf('/admin/listes/abc')).toBeNull();
    expect(tabOf('/admin/listes/abc')).toBe('admin');
  });
});

describe('isTabPage', () => {
  it('is true on the page of the tab itself, in any language', () => {
    expect(isTabPage('/', '/')).toBe(true);
    expect(isTabPage('/de', '/')).toBe(true);
    expect(isTabPage('/quoi-de-neuf', '/quoi-de-neuf')).toBe(true);
    expect(isTabPage('/en/quoi-de-neuf/', '/quoi-de-neuf')).toBe(true);
  });

  it('is false on a page under it', () => {
    expect(isTabPage('/e/noel', '/')).toBe(false);
    expect(isTabPage('/admin/comptes', '/admin')).toBe(false);
  });
});
