import { TokenUsageDto } from '@vuestra/agent-sessions/api';

export const TOKEN_KINDS: readonly (keyof TokenUsageDto)[] = [
  'input',
  'output',
  'cacheRead',
  'cacheWrite',
];

/** The known numbers of tokens; 0 is known as well. */
export function knownTokens(usage: TokenUsageDto | null | undefined) {
  return TOKEN_KINDS.flatMap(kind => {
    const value = usage?.[kind];
    return typeof value === 'number' ? [{ kind, value }] : [];
  });
}

/** The sum of the known numbers; `null` if none is known. */
export function totalTokens(
  usage: TokenUsageDto | null | undefined
): number | null {
  const known = knownTokens(usage);
  return known.length > 0
    ? known.reduce((sum, { value }) => sum + value, 0)
    : null;
}
