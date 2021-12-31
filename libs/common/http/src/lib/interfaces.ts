export interface CollectionDto<T> {
  count: number;
  data: T[];
  page: number;
  pageCount: number;
  total: number;
}

export interface CollectionRequestDto {
  limit?: number;
  offset?: number;
}
