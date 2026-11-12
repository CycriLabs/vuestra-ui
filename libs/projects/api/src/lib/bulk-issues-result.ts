/** Issue a change or deletion of several issues failed for. */
export interface BulkIssueFailureDto {
  issueId: string;
  /** Business ID of the issue, missing if the issue does not exist. */
  businessId?: string;
  reason: string;
}

/** Outcome of a change or deletion of several issues, in request order. */
export interface BulkIssuesResultDto {
  succeeded: string[];
  failed: BulkIssueFailureDto[];
}
