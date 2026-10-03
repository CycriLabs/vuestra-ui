import { CollectionRequestDto } from '@eam-js/backend/api';

export interface TransactionQueryParams extends CollectionRequestDto {
  startDate?: string;
  endDate?: string;
  category?: string[];
  description?: string;
}
