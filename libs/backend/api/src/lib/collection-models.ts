export type SortParameter = `${string},${'asc' | 'desc'}`;

export interface CollectionRequestDto {
  $top?: number;
  $skip?: number;
  $sort?: SortParameter[];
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
