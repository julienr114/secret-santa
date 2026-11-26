import { describe, expect, it } from 'vitest';
import { buildInactiveEmail } from './inactiveEmail';

describe('buildInactiveEmail', () => {
  it('says what goes, what stays, and leads to the app', () => {
    const email = buildInactiveEmail('https://example.test/', 'fr');
    expect(email.subject).toBe('Ton compte Under the Tree sera supprimé');
    expect(email.text).toContain('Dans 30 jours');
    expect(email.text).toContain('il restera ton prénom');
    expect(email.text).toContain('https://example.test/');
  });

  it('exists in the three languages', () => {
    for (const locale of ['en', 'de'] as const) {
      expect(
        buildInactiveEmail('https://example.test/', locale).subject,
      ).not.toBe(buildInactiveEmail('https://example.test/', 'fr').subject);
    }
  });
});
