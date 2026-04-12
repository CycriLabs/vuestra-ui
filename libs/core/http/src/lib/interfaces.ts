export interface SortQueryParamDTO {
  field: string;
  order: 'ASC' | 'DESC';
}

export interface CollectionRequestDto {
  $top?: number;
  $skip?: number;
  $sort?: SortQueryParamDTO[];
}

export interface CollectionMetaDto {
  count: number;
  filterCount: number;
  totalCount: number;
}

export interface CollectionDto<T> {
  data: T[];
  meta: CollectionMetaDto;
}
