import { CreateQueryParams } from '@nestjsx/crud-request';

export interface CollectionDto<T> {
  count: number;
  data: T[];
  page: number;
  pageCount: number;
  total: number;
}

export { CreateQueryParams as CollectionRequestDto };
