import { describe, expect, it } from 'vitest';
import { publicLinks } from './publicLinks';

describe('publicLinks', () => {
  it('links the four pages, « Qui a fait ça » last on the login', () => {
    expect(publicLinks(true, false)).toEqual([
      'data',
      'rules',
      'legal',
      'about',
    ]);
  });

  it('puts « Qui a fait ça » first on the presentation page', () => {
    expect(publicLinks(true, true)).toEqual([
      'about',
      'data',
      'rules',
      'legal',
    ]);
  });

  it('keeps only « Qui a fait ça » without the contact address', () => {
    expect(publicLinks(false, true)).toEqual(['about']);
    expect(publicLinks(false, false)).toEqual(['about']);
  });
});
