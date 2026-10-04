import { Component, computed, inject, input } from '@angular/core';
import { createPayload } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { MenuImports } from '@eam-js/components/menu';
import { ToastService } from '@eam-js/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@eam-js/core/http';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { TagDto } from '@eam-js/finances/api';
import { TAGS_KEYS, TagsApiService } from '@eam-js/finances/data-access';
import { lastValueFrom } from 'rxjs';

/**
 * Tags of a ledger entry: shows them as chips, removes them and adds any of
 * the tags not assigned yet.
 */
@Component({
  selector: 'transaction-tags',
  imports: [Button, Icon, MenuImports, TranslocoDirective],
  template: `
    <div
      *transloco="let t; prefix: 'finances.sec-transactions'"
      class="flex flex-wrap items-center gap-1.5"
    >
      @for (tag of tags(); track tag.id) {
        <span
          class="eamx-text-xs inline-flex items-center gap-1 rounded-full py-0.5 pr-1 pl-2.5 font-medium text-white"
          [style.background-color]="tag.color"
        >
          {{ tag.name }}
          <button
            class="inline-flex rounded-full hover:bg-black/20 disabled:opacity-50"
            type="button"
            [attr.aria-label]="t('remove-tag', { name: tag.name })"
            [disabled]="busy()"
            (click)="removeMutation.mutate(tag)"
          >
            <eamx-icon class="text-sm!">close</eamx-icon>
          </button>
        </span>
      } @empty {
        @if (!entryTags.isLoading()) {
          <span class="eamx-text-muted-xs">{{ t('no-tags') }}</span>
        }
      }

      @if (available().length) {
        <button
          eamx-button
          size="icon-xs"
          variant="outline"
          [attr.aria-label]="t('add-tag')"
          [disabled]="busy()"
          [eamxMenuTrigger]="tagMenu"
        >
          <eamx-icon class="text-base!">add</eamx-icon>
        </button>
        <eamx-menu #tagMenu="ngMenu">
          <ng-template ngMenuContent>
            @for (tag of available(); track tag.id) {
              <button
                eamxMenuItem
                [value]="tag.id"
                (click)="addMutation.mutate(tag)"
              >
                <span
                  class="size-2.5 shrink-0 rounded-full"
                  [style.background-color]="tag.color"
                ></span>
                <span>{{ tag.name }}</span>
              </button>
            }
          </ng-template>
        </eamx-menu>
      }
    </div>
  `,
})
export class TransactionTags {
  private readonly queryClient = inject(QueryClient);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly service = inject(TagsApiService);

  /** ID of the ledger entry, e.g. a transaction. */
  readonly entryId = input.required<string>();

  protected readonly entryTags = injectQuery(() => ({
    queryKey: TAGS_KEYS.entry(this.entryId()),
    queryFn: () => lastValueFrom(this.service.readEntryTags(this.entryId())),
  }));
  private readonly allTags = injectQuery(() => ({
    queryKey: TAGS_KEYS.all(),
    queryFn: () => lastValueFrom(this.service.read()),
  }));

  protected readonly tags = computed(() => this.entryTags.data()?.data ?? []);
  protected readonly available = computed(() => {
    const assigned = new Set(this.tags().map(tag => tag.id));
    return (this.allTags.data()?.data ?? []).filter(
      tag => !assigned.has(tag.id)
    );
  });

  protected readonly addMutation = injectMutation(() => ({
    mutationFn: (tag: TagDto) =>
      lastValueFrom(
        this.service.addEntryTag(
          this.entryId(),
          createPayload({ tagId: tag.id })
        )
      ),
    onSuccess: () => this.reload(),
    onError: (error: ApiError) => this.showError(error),
  }));
  protected readonly removeMutation = injectMutation(() => ({
    mutationFn: (tag: TagDto) =>
      lastValueFrom(
        this.service.removeEntryTag(
          this.entryId(),
          tag.id,
          createPayload<unknown>({})
        )
      ),
    onSuccess: () => this.reload(),
    onError: (error: ApiError) => this.showError(error),
  }));

  protected readonly busy = computed(
    () => this.addMutation.isPending() || this.removeMutation.isPending()
  );

  private reload() {
    this.queryClient.invalidateQueries({
      queryKey: TAGS_KEYS.entry(this.entryId()),
    });
  }

  private showError(error: ApiError) {
    this.toastService.error({
      title: this.transloco.translate('finances.errors.update-tags'),
      message: error.message,
    });
  }
}
