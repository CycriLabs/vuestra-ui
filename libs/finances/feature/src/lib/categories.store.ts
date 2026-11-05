import { computed, inject } from '@angular/core';
import { createPayload, ProcessRequestDto } from '@vuestra/backend/api';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import { CategoryDto, DeleteCategoryDto } from '@vuestra/finances/api';
import {
  CATEGORIES_KEYS,
  CategoriesApiService,
} from '@vuestra/finances/data-access';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';

export class CategoriesStore {
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(CategoriesApiService);

  private readonly selectedEntityId = linkedQueryParam<string | null>(
    'category'
  );

  readonly categories = injectQuery(() => ({
    queryKey: CATEGORIES_KEYS.all(),
    queryFn: () => lastValueFrom(this.service.read()),
  }));

  readonly defaultCategoryMutation = injectMutation(() => ({
    mutationFn: () =>
      lastValueFrom(
        this.service.createDefaultCategories(createPayload<unknown>({}))
      ),
    onSuccess: () => this.reload(),
  }));
  readonly deleteCategoriesMutation = injectMutation(() => ({
    mutationFn: (payload: ProcessRequestDto<DeleteCategoryDto>) =>
      lastValueFrom(this.service.delete(payload)),
    onSuccess: () => this.reload(),
    onError: (error: ApiError) => {
      this.toastService.error({
        title: this.transloco.translate('finances.errors.delete-categories'),
        message: error.message,
      });
    },
  }));

  readonly selectedEntity = computed(() => {
    const id = this.selectedEntityId();
    return id
      ? this.categories.data()?.data.find(entity => entity.id === id) || null
      : null;
  });

  readonly entities = computed(() => this.categories.data()?.data || []);
  readonly error = computed(() => this.categories.error()?.message || null);

  selectEntity(entity: CategoryDto) {
    this.selectedEntityId.set(entity.id);
  }

  deselectEntity() {
    this.selectedEntityId.set(null);
  }

  reload() {
    this.queryClient.invalidateQueries({
      queryKey: CATEGORIES_KEYS.all(),
    });
  }
}
