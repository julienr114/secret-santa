import { describe, expect, it } from 'vitest';
import {
  buildListDeletedEmail,
  buildModerationEmail,
  listDeletedEmails,
  buildReportAck,
  buildReportAnswer,
} from './moderationEmail';

const base = {
  decision: 'stop_link' as const,
  name: 'Noël chez Camille',
  firstName: 'Camille',
  reason: 'Le prénom d’un enfant y figure sans accord.',
  rule: 'others' as const,
  link: 'https://x.test/listes/1',
  rulesLink: 'https://x.test/regles-d-usage',
  contact: true,
};

describe('buildModerationEmail', () => {
  it('says the reason, the rule, what changes and how to contest', () => {
    const email = buildModerationEmail(base, 'fr');
    expect(email.subject).toContain('Noël chez Camille');
    expect(email.text).toContain('Le prénom d’un enfant y figure sans accord.');
    expect(email.text).toContain('Pas d’informations sur quelqu’un d’autre');
    expect(email.text).toContain('https://x.test/regles-d-usage');
    expect(email.text).toContain('Rien n’est effacé');
    expect(email.text).toContain('Réponds à cet email');
  });
  it('says nothing of the usage rules page or of contesting without the contact address', () => {
    const email = buildModerationEmail(
      { ...base, rulesLink: null, contact: false },
      'fr',
    );
    expect(email.text).not.toContain('regles-d-usage');
    expect(email.text).not.toContain('Réponds à cet email');
  });
  it('speaks the language of its author', () => {
    expect(buildModerationEmail(base, 'en').subject).toContain('was stopped');
  });
});

describe('the emails of the reporter', () => {
  it('acknowledges, and answers, without saying who or what', () => {
    expect(buildReportAck('https://x.test', 'fr').text).toContain(
      'ton signalement est arrivé',
    );
    const answer = buildReportAnswer('stop_link', 'https://x.test', 'fr');
    expect(answer.text).toContain('arrêté le lien public');
  });
});

describe('buildListDeletedEmail (ticket 202)', () => {
  const data = {
    name: 'Noël 2026',
    firstName: 'Camille',
    reason: 'La liste contenait des informations sur un enfant.',
    rule: null,
    rulesLink: null,
    contact: 'contact@x.test',
    link: 'https://x.test/',
  };
  it('says which list, the reason, what goes and the contact address', () => {
    const email = buildListDeletedEmail(data, 'fr');
    expect(email.subject).toBe(
      'Ta liste de cadeaux « Noël 2026 » a été supprimée',
    );
    expect(email.text).toContain('Bonjour Camille,');
    expect(email.text).toContain(
      'La raison : La liste contenait des informations sur un enfant.',
    );
    expect(email.text).toContain('Rien ne peut être rétabli');
    expect(email.text).toContain('contact@x.test');
    expect(email.html).not.toContain('<img');
  });
  it('names the rule when a report led to it', () => {
    const email = buildListDeletedEmail(
      { ...data, rule: 'others', rulesLink: 'https://x.test/regles-d-usage' },
      'fr',
    );
    expect(email.text).toContain('Pas d’informations sur quelqu’un d’autre');
    expect(email.text).toContain('https://x.test/regles-d-usage');
  });
  it('gives no address to write to without one', () => {
    const email = buildListDeletedEmail({ ...data, contact: null }, 'fr');
    expect(email.text).not.toContain('Écris à');
  });
  it('speaks english and german, with the reason in both', () => {
    const en = buildListDeletedEmail(data, 'en');
    expect(en.subject).toContain('was deleted');
    expect(en.text).toContain('The reason: La liste contenait');
    const de = buildListDeletedEmail(data, 'de');
    expect(de.subject).toContain('wurde gelöscht');
    expect(de.text).toContain('Die Begründung: La liste contenait');
  });
});

describe('listDeletedEmails (ticket 202)', () => {
  const how = {
    reason: 'Un enfant, sans accord.',
    rule: null,
    contact: 'contact@x.test',
    linkOf: (locale: string) => `https://x.test/${locale}`,
    rulesLinkOf: () => null,
  };
  const holders = [
    { email: 'camille@x.fr', firstName: 'Camille', language: 'fr' },
    { email: 'hugo@x.fr', firstName: ' ', language: 'de' },
    { email: 'lea@x.fr', firstName: 'Léa', language: 'xx' },
  ];
  it('sends one email to each holder, in their language, answered at the contact address', () => {
    const emails = listDeletedEmails({ title: 'Noël 2026', holders }, how);
    expect(emails.map((email) => email.to)).toEqual([
      'camille@x.fr',
      'hugo@x.fr',
      'lea@x.fr',
    ]);
    expect(emails.map((email) => email.locale)).toEqual(['fr', 'de', 'fr']);
    expect(emails[1]!.subject).toContain('wurde gelöscht');
    // No first name: a greeting without one.
    expect(emails[1]!.text.startsWith('Hallo,')).toBe(true);
    expect(emails.every((email) => email.replyTo === 'contact@x.test')).toBe(
      true,
    );
    expect(
      emails.every((email) => email.text.includes('Un enfant, sans accord.')),
    ).toBe(true);
  });
  it('sends nothing for a list nobody held, and sets no reply address without contact', () => {
    expect(listDeletedEmails({ title: 'x', holders: [] }, how)).toEqual([]);
    const [one] = listDeletedEmails(
      { title: 'x', holders },
      { ...how, contact: null },
    );
    expect(one).not.toHaveProperty('replyTo');
  });
});
