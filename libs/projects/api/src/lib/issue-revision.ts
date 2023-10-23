import { IssueDto } from './issue';

export interface RevisionInfoDto {
  id: number;
  timestamp: number;
  modifier: string;
}

export enum RevisionType {
  ADD,
  MOD,
  DEL,
  UNKNOWN,
}

export interface IssueRevisionDto {
  issue: IssueDto;
  revisionInfo: RevisionInfoDto;
  revisionType: RevisionType;
}
