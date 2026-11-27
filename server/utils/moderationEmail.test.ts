import { describe, expect, it } from 'vitest';
import {
  buildModerationEmail,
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
