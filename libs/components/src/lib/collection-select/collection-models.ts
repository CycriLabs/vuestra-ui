export type SortParameter = `${string},${'asc' | 'desc'}`;

/** Narrows the collection to the items whose `field` contains `value`. */
export interface CollectionFilterDto {
  field: string;
  operator: '$cont';
  value: string;
}

export interface CollectionRequestDto {
  $top?: number;
  $skip?: number;
  $sort?: SortParameter[];
  /** Set while the user types a search. */
  filter?: CollectionFilterDto[];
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
