import { computed, inject } from '@angular/core';
import { injectQuery, QueryClient } from '@vuestra/core/http';
import { TagDto } from '@vuestra/finances/api';
import { TAGS_KEYS, TagsApiService } from '@vuestra/finances/data-access';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';

export class TagsStore {
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(TagsApiService);

  private readonly selectedEntityId = linkedQueryParam<string | null>('tag');

  readonly tags = injectQuery(() => ({
    queryKey: TAGS_KEYS.all(),
    queryFn: () => lastValueFrom(this.service.read()),
  }));

  readonly selectedEntity = computed(() => {
    const id = this.selectedEntityId();
    return id
      ? this.tags.data()?.data.find(entity => entity.id === id) || null
      : null;
  });

  readonly entities = computed(() => this.tags.data()?.data || []);
  readonly error = computed(() => this.tags.error()?.message || null);

  selectEntity(entity: TagDto) {
    this.selectedEntityId.set(entity.id);
  }

  deselectEntity() {
    this.selectedEntityId.set(null);
  }

  reload() {
    this.queryClient.invalidateQueries({
      queryKey: TAGS_KEYS.all(),
    });
  }
}
