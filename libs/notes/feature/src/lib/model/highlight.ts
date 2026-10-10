export interface TextPart {
  text: string;
  match: boolean;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Words of a search query, as the backend matches them. */
export function searchTerms(query: string): string[] {
  return query
    .toLowerCase()
    .split(/\s+/)
    .map(term => term.replace(/^#/, ''))
    .filter(term => term.length > 0);
}

/**
 * Splits `text` into parts that do or don't match any of the terms
 * (case-insensitive).
 */
export function highlight(text: string, terms: string[]): TextPart[] {
  if (!text) {
    return [];
  }
  const active = terms.filter(Boolean);
  if (active.length === 0) {
    return [{ text, match: false }];
  }
  const pattern = new RegExp(`(${active.map(escapeRegExp).join('|')})`, 'gi');
  return text
    .split(pattern)
    .filter(part => part.length > 0)
    .map(part => ({
      text: part,
      match: active.some(term => term.toLowerCase() === part.toLowerCase()),
    }));
}

/**
 * Simple fuzzy score for the quick switcher: all characters of the query
 * must appear in order; consecutive matches and word starts score higher.
 * Returns -1 if there's no match.
 */
export function fuzzyScore(text: string, query: string): number {
  const haystack = text.toLowerCase();
  const needle = query.toLowerCase().replace(/\s+/g, '');
  if (!needle) {
    return 0;
  }
  const direct = haystack.indexOf(needle);
  if (direct >= 0) {
    return 1000 - direct + (direct === 0 ? 500 : 0);
  }
  let score = 0;
  let position = 0;
  let previous = -2;
  for (const char of needle) {
    const index = haystack.indexOf(char, position);
    if (index < 0) {
      return -1;
    }
    score += index === previous + 1 ? 10 : 1;
    if (index === 0 || /[\s\-_/.]/.test(haystack[index - 1])) {
      score += 5;
    }
    previous = index;
    position = index + 1;
  }
  return score;
}
