import { CommandItem } from '@vuestra/components/command-bar';

/** Results per group of the backend modes. */
export const ENTITY_SEARCH_LIMIT = 5;
/** Backend modes wait longer for typing to pause than the browser ones. */
export const ENTITY_SEARCH_DEBOUNCE_MS = 250;

/**
 * Combines the results of searches that run in parallel, in their order; a
 * failed search is left out, unless all fail.
 */
export async function combineSearches(
  searches: Promise<CommandItem[]>[]
): Promise<CommandItem[]> {
  const results = await Promise.allSettled(searches);
  const failed = results.filter(result => result.status === 'rejected');
  if (results.length && failed.length === results.length) {
    throw failed[0].reason;
  }
  return results.flatMap(result =>
    result.status === 'fulfilled' ? result.value : []
  );
}
