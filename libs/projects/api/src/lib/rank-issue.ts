/**
 * Moves an issue directly before or after another issue of the project, given
 * by its business ID. Exactly one of both must be set.
 */
export type RankIssueDto = { before: string } | { after: string };
