import { describe, expect, it } from 'vitest';
import { reuseVerdict, type ReuseFacts } from './listReuse';

const ready: ReuseFacts = {
  here: false,
  draft: false,
  occasions: 1,
  current: true,
  figures: true,
  needsFigure: false,
  inTheWay: false,
};

describe('reuseVerdict', () => {
  it('lets a published list of another occasion in', () => {
    expect(reuseVerdict(ready)).toBe('ok');
  });

  it('says a list is already there before anything else', () => {
    expect(reuseVerdict({ ...ready, here: true, draft: true })).toBe('here');
  });

  it('never takes a draft: it cannot be in two occasions', () => {
    expect(reuseVerdict({ ...ready, draft: true })).toBe('draft');
  });

  it('takes no list that is in no occasion, nor one of a year gone', () => {
    expect(reuseVerdict({ ...ready, occasions: 0 })).toBe('none');
    expect(reuseVerdict({ ...ready, current: false })).toBe('over');
  });

  it('asks me to figure on it only from my Secret Santa', () => {
    expect(reuseVerdict({ ...ready, figures: false })).toBe('ok');
    expect(reuseVerdict({ ...ready, figures: false, needsFigure: true })).toBe(
      'absent',
    );
  });

  it('refuses a list with someone already listed in the occasion', () => {
    expect(reuseVerdict({ ...ready, inTheWay: true })).toBe('in_the_way');
  });
});
