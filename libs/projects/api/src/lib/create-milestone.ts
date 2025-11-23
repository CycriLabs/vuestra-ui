export interface CreateMilestoneDto {
  version: string;
  description: string | null;
  startDate: string | null;
  dueDate: string | null;
}
