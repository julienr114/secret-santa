import { describe, expect, it } from 'vitest';
import { llmsTxt } from './llmsTxt';

describe('llmsTxt', () => {
  const settings = {
    baseUrl: 'https://under-the-tree.party/',
    contactEmail: 'contact@under-the-tree.party',
  };

  it('links the home, the AI pages, the data, the rules and the contact', () => {
    const text = llmsTxt(settings);
    for (const link of [
      '(https://under-the-tree.party/en)',
      '(https://under-the-tree.party/en/ia)',
      '(https://under-the-tree.party/en/ia/outils)',
      '(https://under-the-tree.party/en/confidentialite)',
      '(https://under-the-tree.party/en/regles-d-usage)',
      'https://under-the-tree.party/mcp',
    ]) {
      expect(text).toContain(link);
    }
    expect(text).toContain('contact@under-the-tree.party');
    expect(text).not.toContain('party//');
  });

  it('is short, in English, and without a brand', () => {
    const lines = llmsTxt(settings).split('\n').filter(Boolean);
    expect(lines.length).toBeGreaterThanOrEqual(14);
    expect(lines.length).toBeLessThanOrEqual(24);
    expect(llmsTxt(settings)).toMatch(/^# Under the Tree/);
  });

  it('leaves out what answers 404 without the contact address', () => {
    const text = llmsTxt({ ...settings, contactEmail: '' });
    expect(text).not.toContain('/confidentialite');
    expect(text).not.toContain('/regles-d-usage');
    expect(text).not.toContain('Contact');
    expect(text).toContain('/ia/outils');
  });
});
