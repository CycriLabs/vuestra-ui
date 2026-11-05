import { computed, inject } from '@angular/core';
import { injectQuery, QueryClient } from '@vuestra/core/http';
import { MerchantDto } from '@vuestra/finances/api';
import {
  MERCHANTS_KEYS,
  MerchantsApiService,
} from '@vuestra/finances/data-access';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';

export class MerchantsStore {
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(MerchantsApiService);

  private readonly selectedEntityId = linkedQueryParam<string | null>(
    'merchant'
  );

  readonly merchants = injectQuery(() => ({
    queryKey: MERCHANTS_KEYS.all(),
    queryFn: () => lastValueFrom(this.service.read()),
  }));

  readonly selectedEntity = computed(() => {
    const id = this.selectedEntityId();
    return id
      ? this.merchants.data()?.data.find(entity => entity.id === id) || null
      : null;
  });

  readonly entities = computed(() => this.merchants.data()?.data || []);
  readonly error = computed(() => this.merchants.error()?.message || null);

  selectEntity(entity: MerchantDto) {
    this.selectedEntityId.set(entity.id);
  }

  deselectEntity() {
    this.selectedEntityId.set(null);
  }

  reload() {
    this.queryClient.invalidateQueries({
      queryKey: MERCHANTS_KEYS.all(),
    });
  }
}
