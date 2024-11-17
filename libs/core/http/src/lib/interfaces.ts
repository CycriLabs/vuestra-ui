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

export type {
  CreateQueryParams as CollectionRequestDto,
  CreateEntityParams as EntityRequestDto,
};
