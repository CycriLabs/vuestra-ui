import { IssueType } from './issue-type';

export interface CreateIssueDto {
  title: string;
  description: string;
  type: IssueType;
  project: { slug: string };
}
