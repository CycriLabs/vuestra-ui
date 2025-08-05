import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  createOptions,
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
  private readonly http = inject(HttpClient);
  private readonly api = inject(CategoriesApi);

  createDefaultCategories(
    payload: ProcessRequestDto<unknown>
  ): Observable<CategoryDto[]> {
    return this.http
      .post<
        CollectionDto<CategoryDto>
      >(this.api.commands.defaultCategories(), payload)
      .pipe(map(response => response.data));
  }

  create(
    payload: ProcessRequestDto<CreateCategoryDto>
  ): Observable<CategoryDto> {
    return this.http
      .post<ProcessResponseDto<CategoryDto>>(this.api.commands.base(), payload)
      .pipe(map(response => response.data));
  }

  read(
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<CategoryDto>> {
    return this.http.get<CollectionDto<CategoryDto>>(
      this.api.queries.base(),
      createOptions({
        collectionParams,
      })
    );
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateCategoryDto>
  ): Observable<void> {
    return this.http.patch<void>(this.api.commands.category(id), payload);
  }

  delete(payload: ProcessRequestDto<DeleteCategoryDto>): Observable<void> {
    return this.http.post<void>(this.api.commands.delete(), payload);
  }
}
