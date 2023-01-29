import { CreateEntityParams, CreateQueryParams } from './request-query-builder';

export interface CollectionMetaDto {
  count: number;
  filterCount: number;
  totalCount: number;
}

export interface CollectionDto<T> {
  data: T[];
  meta: CollectionMetaDto;
}

export { CreateQueryParams as CollectionRequestDto };
export { CreateEntityParams as EntityRequestDto };
