export interface DataFilterParams {
  /** First day (`yyyy-MM-dd`). */
  startDate?: string;
  /** Last day (`yyyy-MM-dd`), included. */
  endDate?: string;
  desiredDataPoints?: number;
}
