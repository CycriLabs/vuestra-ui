import { Injectable } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  HttpClientService,
} from '@eam-js/core/http';
import { CategoriesApi, CategoryDto } from '@eam-js/finances/api';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CategoriesApiService {
  constructor(private readonly http: HttpClientService) {}

  read(
    collectionParams: CollectionRequestDto
  ): Observable<CollectionDto<CategoryDto>> {
    return this.http.get<CollectionDto<CategoryDto>>(
      CategoriesApi.query.base(),
      {
        collectionParams,
      }
    );
  }
}
