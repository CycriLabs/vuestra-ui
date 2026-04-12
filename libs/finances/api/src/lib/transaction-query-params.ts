import { CollectionRequestDto } from '@eam-js/core/http';

export interface TransactionQueryParams extends CollectionRequestDto {
  startDate?: string;
  endDate?: string;
  category?: string[];
  description?: string;
}
