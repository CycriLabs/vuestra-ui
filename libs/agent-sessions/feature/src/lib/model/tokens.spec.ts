import { knownTokens, totalTokens } from './tokens';

describe('tokens', () => {
  it('should add up the known numbers only', () => {
    expect(
      totalTokens({ input: 1, output: 20, cacheRead: 300, cacheWrite: 4000 })
    ).toBe(4321);
    expect(totalTokens({ input: 5, output: null })).toBe(5);
  });

  it('should tell apart 0 and no number', () => {
    expect(totalTokens({ input: 0 })).toBe(0);
    expect(totalTokens({ output: null })).toBeNull();
    expect(totalTokens({})).toBeNull();
    expect(totalTokens(null)).toBeNull();
    expect(totalTokens(undefined)).toBeNull();
  });

  it('should list the known numbers in a fixed order', () => {
    expect(knownTokens({ cacheWrite: 2, input: 0 })).toEqual([
      { kind: 'input', value: 0 },
      { kind: 'cacheWrite', value: 2 },
    ]);
  });
});
