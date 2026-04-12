import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  RequestBuilder,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CategoriesApi,
  CategoryDto,
  CreateCategoryDto,
  DeleteCategoryDto,
  UpdateCategoryDto,
} from '@eam-js/finances/api';
import { map, Observable } from 'rxjs';

export const CATEGORIES_KEYS = {
  all: () => ['categories'] as const,
};

@Injectable({ providedIn: 'root' })
export class CategoriesApiService {
  private readonly rb = inject(RequestBuilder);

  createDefaultCategories(
    payload: ProcessRequestDto<unknown>
  ): Observable<CategoryDto[]> {
    return this.rb
      .post<
        CollectionDto<CategoryDto>,
        ProcessRequestDto<unknown>
      >(CategoriesApi.COMMAND_DEFAULT_CATEGORIES, { value: payload })
      .pipe(map(response => response.data));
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

  delete(payload: ProcessRequestDto<DeleteCategoryDto>): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<DeleteCategoryDto>>(
      CategoriesApi.COMMAND_DELETE_CATEGORY,
      { value: payload }
    );
  }
}
