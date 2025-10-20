import { IssueDto } from './issue';

export type RevisionType = 'ADD' | 'MOD' | 'DEL' | 'UNKNOWN';

export interface RevisionInfoDto {
  id: number;
  timestamp: number;
  modifier: string;
}

export interface IssueRevisionDto {
  issue: IssueDto;
  revisionInfo: RevisionInfoDto;
  revisionType: RevisionType;
}
