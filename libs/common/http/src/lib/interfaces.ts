import { CreateEntityParams, CreateQueryParams } from './request-query-builder';

export interface CollectionDto<T> {
  count: number;
  data: T[];
  page: number;
  pageCount: number;
  total: number;
}

export { CreateQueryParams as CollectionRequestDto };
export { CreateEntityParams as EntityRequestDto };
