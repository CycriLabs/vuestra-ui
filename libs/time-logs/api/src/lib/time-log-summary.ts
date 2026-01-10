export interface TimeLogSummaryDto {
  userId: string;
  businessIdentifier: string;
  businessType: string;
  businessModule: string;
  startTime: string;
  endTime: string;
  totalDurationMinutes: number;
  totalDurationHours: number;
  entryCount: number;
}
