import { inject, Injectable } from '@angular/core';
import { queryOptions } from '@eam-js/core/http';
import { lastValueFrom } from 'rxjs';
import { PROPERTIES_KEYS, PropertiesClient } from './properties-client';

@Injectable({ providedIn: 'root' })
export class PropertiesRepository {
  private readonly client = inject(PropertiesClient);

  definitions(entityType: string) {
    return queryOptions({
      queryKey: PROPERTIES_KEYS.definitions(entityType),
      queryFn: () => lastValueFrom(this.client.definitions(entityType)),
    });
  }
}
