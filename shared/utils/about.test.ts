import { describe, expect, it } from 'vitest';
import { aboutBlocks, externalLink } from './about';

describe('externalLink', () => {
  it('keeps an https address and refuses the rest', () => {
    expect(externalLink('coffee', 'https://ko-fi.com/julien')).toBe(
      'https://ko-fi.com/julien',
    );
    expect(externalLink('coffee', 'http://ko-fi.com/julien')).toBeNull();
    expect(externalLink('coffee', 'javascript:alert(1)')).toBeNull();
    expect(externalLink('coffee', '')).toBeNull();
    expect(externalLink('coffee', 'pas une adresse')).toBeNull();
  });

  it('gives GitHub profile, never a repository', () => {
    expect(externalLink('github', 'https://github.com/julien')).toBe(
      'https://github.com/julien',
    );
    expect(externalLink('github', 'https://github.com/julien/')).toBe(
      'https://github.com/julien/',
    );
    expect(externalLink('github', 'https://github.com/julien/app')).toBeNull();
    expect(externalLink('github', 'https://gitlab.com/julien')).toBeNull();
    expect(externalLink('github', 'https://github.com')).toBeNull();
  });

  it('wants LinkedIn on its own domain', () => {
    expect(externalLink('linkedin', 'https://www.linkedin.com/in/julien')).toBe(
      'https://www.linkedin.com/in/julien',
    );
    expect(
      externalLink('linkedin', 'https://linkedin.com.evil.example/in/x'),
    ).toBeNull();
  });
});

describe('aboutBlocks', () => {
  const none = {
    linkedinUrl: '',
    githubUrl: '',
    coffeeUrl: '',
    contactEmail: '',
  };

  it('shows nothing without an address', () => {
    expect(aboutBlocks(none)).toEqual({
      linkedin: null,
      github: null,
      coffee: null,
      contact: null,
      work: false,
    });
  });

  it('shows each block whose address is given', () => {
    const blocks = aboutBlocks({
      linkedinUrl: 'https://www.linkedin.com/in/julien',
      githubUrl: 'https://github.com/julien/app',
      coffeeUrl: 'https://ko-fi.com/julien',
      contactEmail: ' contact@under-the-tree.party ',
    });
    expect(blocks.linkedin).toBe('https://www.linkedin.com/in/julien');
    expect(blocks.github).toBeNull();
    expect(blocks.coffee).toBe('https://ko-fi.com/julien');
    expect(blocks.contact).toBe('contact@under-the-tree.party');
    expect(blocks.work).toBe(true);
  });
});
