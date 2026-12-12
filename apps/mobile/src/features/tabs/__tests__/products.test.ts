import { DEFAULT_ENABLED, isTabVisible } from '../logic/products';

describe('isTabVisible', () => {
  it('shows an enabled product while its connection is unknown', () => {
    expect(isTabVisible('lift', DEFAULT_ENABLED, {})).toBe(true);
  });
  it('hides a product the user switched off', () => {
    expect(isTabVisible('lift', { ...DEFAULT_ENABLED, lift: false }, { lift: true })).toBe(false);
  });
  it('hides a product whose data is not reachable yet', () => {
    expect(isTabVisible('peppers', DEFAULT_ENABLED, { peppers: false })).toBe(false);
  });
});
