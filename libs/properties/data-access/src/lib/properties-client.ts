import { inject, Injectable } from '@angular/core';
import { RequestBuilder } from '@eam-js/core/http';
import { PropertiesApi, PropertyDefinition } from '@eam-js/properties/api';
import { Observable } from 'rxjs';

export const PROPERTIES_KEYS = {
  all: () => ['properties'] as const,
  definitions: (entityType: string) =>
    [...PROPERTIES_KEYS.all(), 'definitions', entityType] as const,
};

@Injectable({ providedIn: 'root' })
export class PropertiesClient {
  private readonly rb = inject(RequestBuilder);

  definitions(entityType: string): Observable<PropertyDefinition[]> {
    return this.rb.get<PropertyDefinition[]>(PropertiesApi.QUERY_DEFINITIONS, {
      path: { entityType },
    });
  }
}
