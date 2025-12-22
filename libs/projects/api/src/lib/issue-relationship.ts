import { IssueDto } from './issue';

export type IssueRelationshipType = 'BLOCKS' | 'BLOCKED_BY';

export interface IssueRelationshipDto {
  id: string;
  type: IssueRelationshipType;
  sourceIssue: IssueDto;
  targetIssue: IssueDto;
  creator: string;
  created: string;
  updated: string;
}
