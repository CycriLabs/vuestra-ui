/** Change of several issues, which may belong to different projects. */
export interface BulkUpdateIssuesDto {
  issueIds: string[];
  /** State to move the issues to; left out keeps their state. */
  workflowStateId?: string;
  /** Person to assign the issues to, `''` to unassign; left out keeps it. */
  assignee?: string;
}
