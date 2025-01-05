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
} from '@eam-js/finances/api';
import { map, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CategoriesApiService {
  #http = inject(HttpClientService);

  create(
    category: ProcessRequestDto<CreateCategoryDto>
  ): Observable<CategoryDto> {
    return this.#http
      .post<
        ProcessResponseDto<CategoryDto>
      >(CategoriesApi.command.base(), category)
      .pipe(map(response => response.data));
  }

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<CategoryDto>> {
    return this.#http.get<CollectionDto<CategoryDto>>(
      CategoriesApi.query.base(),
      {
        collectionParams,
      }
    );
  }
}
