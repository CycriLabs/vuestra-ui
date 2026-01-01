import { IssueDto } from './issue';

export type IssueRelationshipType = 'BLOCKS' | 'BLOCKED_BY';

export const IssueRelationshipTypeMapping: Record<
  IssueRelationshipType,
  string
> = {
  BLOCKS: 'issueRelationships.blocks',
  BLOCKED_BY: 'issueRelationships.blockedBy',
};

export interface IssueRelationshipDto {
  id: string;
  type: IssueRelationshipType;
  sourceIssue: IssueDto;
  targetIssue: IssueDto;
  creator: string;
  created: string;
  updated: string;
}
