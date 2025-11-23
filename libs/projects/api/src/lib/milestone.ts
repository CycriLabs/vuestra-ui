export interface MilestoneDto {
  id: string;
  version: string;
  description?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
  closed: boolean;
  creator: string;
  created: string;
  updated: string;
}
