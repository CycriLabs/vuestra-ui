import { computed, inject } from '@angular/core';
import { injectQuery, QueryClient } from '@eam-js/core/http';
import { TagDto } from '@eam-js/finances/api';
import { TAGS_KEYS, TagsApiService } from '@eam-js/finances/data-access';
import { linkedQueryParam } from '@eam-js/utilities/inject';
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
