import { fuzzyScore, highlight, searchTerms } from './highlight';

describe('highlight', () => {
  it('should split matches case-insensitively', () => {
    expect(highlight('Linear Algebra notes', ['algebra'])).toEqual([
      { text: 'Linear ', match: false },
      { text: 'Algebra', match: true },
      { text: ' notes', match: false },
    ]);
  });

  it('should escape regular expression characters', () => {
    expect(highlight('a+b (c)', ['(c)'])).toEqual([
      { text: 'a+b ', match: false },
      { text: '(c)', match: true },
    ]);
  });

  it('should return the whole text without terms', () => {
    expect(highlight('text', [])).toEqual([{ text: 'text', match: false }]);
  });
});

describe('searchTerms', () => {
  it('should split words and strip hashes', () => {
    expect(searchTerms('  Thesis #Ideas ')).toEqual(['thesis', 'ideas']);
  });
});

describe('fuzzyScore', () => {
  it('should prefer prefix and substring matches', () => {
    expect(fuzzyScore('Thesis outline', 'thes')).toBeGreaterThan(
      fuzzyScore('My thesis', 'thes')
    );
    expect(fuzzyScore('My thesis', 'thes')).toBeGreaterThan(
      fuzzyScore('The history', 'thes')
    );
  });

  it('should match characters in order', () => {
    expect(fuzzyScore('Linear algebra', 'lnalg')).toBeGreaterThan(0);
    expect(fuzzyScore('Linear algebra', 'xyz')).toBe(-1);
  });
});
