import { AgentSessionLinkType } from '@vuestra/agent-sessions/api';

/** A GitHub issue or pull request. */
export interface GitHubLink {
  type: Extract<AgentSessionLinkType, 'GITHUB_ISSUE' | 'GITHUB_PULL_REQUEST'>;
  /** Short form of the URL, without sub-page, query and fragment. */
  url: string;
  /** E.g. `CycriLabs/vuestra#383`. */
  label: string;
  /** Without the owner, e.g. `vuestra#383`. */
  shortLabel: string;
}

/** The URLs the backend accepts; it ignores what follows the number. */
const GITHUB_URL =
  /^(?:https?:\/\/)?(?:www\.)?github\.com\/([a-z0-9_-]{1,100})\/([a-z0-9._-]{1,100})\/(issues|pull)\/([1-9]\d{0,17})(?:[/?#].*)?$/i;

/**
 * The issue or pull request of a GitHub URL, also without `https://`; `null`
 * for any other text.
 */
export function parseGitHubLink(
  text: string | null | undefined
): GitHubLink | null {
  const match = GITHUB_URL.exec(text?.trim() ?? '');
  if (!match) {
    return null;
  }
  const [, owner, repository, rawKind, number] = match;
  const kind = rawKind.toLowerCase();
  return {
    type: kind === 'pull' ? 'GITHUB_PULL_REQUEST' : 'GITHUB_ISSUE',
    url: `https://github.com/${owner}/${repository}/${kind}/${number}`,
    label: `${owner}/${repository}#${number}`,
    shortLabel: `${repository}#${number}`,
  };
}
