import { computed, inject } from '@angular/core';
import { injectQuery, QueryClient } from '@eam-js/core/http';
import { InstitutionDto } from '@eam-js/finances/api';
import {
  INSTITUTIONS_KEYS,
  InstitutionsApiService,
} from '@eam-js/finances/data-access';
import { linkedQueryParam } from '@eam-js/utilities/inject';
import { lastValueFrom } from 'rxjs';

export class InstitutionsStore {
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(InstitutionsApiService);

  private readonly selectedEntityId = linkedQueryParam<string | null>(
    'institution'
  );

  readonly institutions = injectQuery(() => ({
    queryKey: INSTITUTIONS_KEYS.all(),
    queryFn: () => lastValueFrom(this.service.read()),
  }));

  readonly selectedEntity = computed(() => {
    const id = this.selectedEntityId();
    return id
      ? this.institutions.data()?.data.find(entity => entity.id === id) || null
      : null;
  });

  readonly entities = computed(() => this.institutions.data()?.data || []);
  readonly error = computed(() => this.institutions.error()?.message || null);

  selectEntity(entity: InstitutionDto) {
    this.selectedEntityId.set(entity.id);
  }

  deselectEntity() {
    this.selectedEntityId.set(null);
  }

  reload() {
    this.queryClient.invalidateQueries({
      queryKey: INSTITUTIONS_KEYS.all(),
    });
  }
}
