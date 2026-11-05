import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  CategoriesApi,
  CategoryDto,
  CreateCategoryDto,
  DeleteCategoryDto,
  MoveCategoryDto,
  UpdateCategoryDto,
} from '@vuestra/finances/api';
import { map, Observable } from 'rxjs';

export const CATEGORIES_KEYS = {
  all: () => ['categories'] as const,
};

@Service()
export class CategoriesApiService {
  private readonly rb = inject(RequestBuilder);

  createDefaultCategories(
    payload: ProcessRequestDto<unknown>
  ): Observable<CategoryDto[]> {
    return this.rb
      .post<
        ProcessResponseDto<CollectionDto<CategoryDto>>,
        ProcessRequestDto<unknown>
      >(CategoriesApi.COMMAND_DEFAULT_CATEGORIES, { value: payload })
      .pipe(map(response => response.data.data));
  }

  create(
    payload: ProcessRequestDto<CreateCategoryDto>
  ): Observable<CategoryDto> {
    return this.rb
      .post<
        ProcessResponseDto<CategoryDto>,
        ProcessRequestDto<CreateCategoryDto>
      >(CategoriesApi.COMMAND_CATEGORIES, { value: payload })
      .pipe(map(response => response.data));
  }

  read(
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<CategoryDto>> {
    return this.rb.get<CollectionDto<CategoryDto>>(
      CategoriesApi.QUERY_CATEGORIES,
      {
        query: collectionParams,
      }
    );
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateCategoryDto>
  ): Observable<void> {
    return this.rb.patch<void, ProcessRequestDto<UpdateCategoryDto>>(
      CategoriesApi.COMMAND_CATEGORY,
      { value: payload },
      { path: { id } }
    );
  }

  move(
    id: string,
    payload: ProcessRequestDto<MoveCategoryDto>
  ): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<MoveCategoryDto>>(
      CategoriesApi.COMMAND_MOVE_CATEGORY,
      { value: payload },
      { path: { id } }
    );
  }

  delete(payload: ProcessRequestDto<DeleteCategoryDto>): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<DeleteCategoryDto>>(
      CategoriesApi.COMMAND_DELETE_CATEGORY,
      { value: payload }
    );
  }
}
