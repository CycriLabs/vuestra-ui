export interface UpdateMilestoneDto {
  version?: string | null;
  description?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
  closed?: boolean | null;
}
