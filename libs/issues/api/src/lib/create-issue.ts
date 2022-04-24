export interface CreateIssueDto {
  title: string;
  description: string;
  project: { id: number };
}
