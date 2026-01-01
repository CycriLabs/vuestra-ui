import { IssueRelationshipType } from './issue-relationship';

export interface CreateIssueRelationshipDto {
  type: IssueRelationshipType;
  targetIssueId: string;
}
