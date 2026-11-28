import { describe, expect, it } from 'vitest';
import { accountName } from './accountName';

describe('accountName', () => {
  it('gives the first name', () => {
    expect(accountName({ firstName: ' Gabi ' })).toBe('Gabi');
  });

  it('says « Quelqu’un » without one, in the language of the account', () => {
    expect(accountName({ firstName: null })).toBe('Quelqu’un');
    expect(accountName({ firstName: '  ', language: 'en' })).toBe('Someone');
    expect(accountName({ firstName: null, language: 'de' })).toBe('Jemand');
  });

  it('never gives a piece of an address', () => {
    expect(accountName({ firstName: null })).not.toMatch(/@|\./);
  });
});
