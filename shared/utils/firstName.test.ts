import { describe, expect, it } from 'vitest';
import { FIRST_NAME_PAGE, afterLogin, firstNameFrom } from './firstName';

describe('afterLogin', () => {
  it('opens home or the page asked for once the account exists', () => {
    expect(afterLogin({ pending: false }, null)).toBe('/');
    expect(afterLogin({ pending: false }, '/l/abc')).toBe('/l/abc');
  });

  it('asks for the first name first when the address has no account', () => {
    expect(afterLogin({ pending: true }, null)).toBe(FIRST_NAME_PAGE);
    expect(afterLogin({ pending: true }, '/l/abc?x=1')).toBe(
      '/prenom?next=%2Fl%2Fabc%3Fx%3D1',
    );
  });
});

describe('firstNameFrom', () => {
  it('comes back to the page that was asked for', () => {
    expect(firstNameFrom('/')).toBe(FIRST_NAME_PAGE);
    expect(firstNameFrom('/e/noel')).toBe('/prenom?next=%2Fe%2Fnoel');
  });
});
