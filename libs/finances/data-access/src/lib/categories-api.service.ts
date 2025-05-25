import { inject, Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import {
  CategoriesApi,
  CategoryDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from '@eam-js/finances/api';
import { map, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CategoriesApiService {
  #http = inject(HttpClientService);
  private readonly api = inject(CategoriesApi);

  create(
    payload: ProcessRequestDto<CreateCategoryDto>
  ): Observable<CategoryDto> {
    return this.#http
      .post<ProcessResponseDto<CategoryDto>>(this.api.commands.base(), payload)
      .pipe(map(response => response.data));
  }

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<CategoryDto>> {
    return this.#http.get<CollectionDto<CategoryDto>>(this.api.queries.base(), {
      collectionParams,
    });
  }

  update(
    id: string,
    payload: ProcessRequestDto<UpdateCategoryDto>
  ): Observable<void> {
    return this.#http.patch<void>(this.api.commands.category(id), payload);
  }
}
