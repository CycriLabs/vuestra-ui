import { inject, Service } from '@angular/core';
import { RequestBuilder } from '@vuestra/core/http';
import { PropertiesApi, PropertyDefinition } from '@vuestra/properties/api';
import { Observable } from 'rxjs';

export const PROPERTIES_KEYS = {
  all: () => ['properties'] as const,
  definitions: (entityType: string) =>
    [...PROPERTIES_KEYS.all(), 'definitions', entityType] as const,
};

@Service()
export class PropertiesClient {
  private readonly rb = inject(RequestBuilder);

  definitions(entityType: string): Observable<PropertyDefinition[]> {
    return this.rb.get<PropertyDefinition[]>(PropertiesApi.QUERY_DEFINITIONS, {
      path: { entityType },
    });
  }
}
