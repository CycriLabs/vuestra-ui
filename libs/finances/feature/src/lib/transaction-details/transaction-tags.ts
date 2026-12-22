import {
  booleanAttribute,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { TagDto } from '@vuestra/finances/api';
import { TAGS_KEYS, TagsApiService } from '@vuestra/finances/data-access';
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
          class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium text-white"
          [class.pr-1]="!readonly()"
          [style.background-color]="tag.color"
        >
          {{ tag.name }}
          @if (!readonly()) {
            <button
              class="inline-flex rounded-full hover:bg-black/20 disabled:opacity-50"
              type="button"
              [attr.aria-label]="t('remove-tag', { name: tag.name })"
              [disabled]="busy()"
              (click)="removeMutation.mutate(tag)"
            >
              <vx-icon class="text-sm!">close</vx-icon>
            </button>
          }
        </span>
      } @empty {
        @if (!entryTags.isLoading()) {
          <span class="text-muted-foreground text-xs">{{ t('no-tags') }}</span>
        }
      }

      @if (!readonly() && available().length) {
        <button
          size="icon-xs"
          variant="outline"
          vx-button
          [attr.aria-label]="t('add-tag')"
          [disabled]="busy()"
          [vxMenuTrigger]="tagMenu"
        >
          <vx-icon class="text-base!">add</vx-icon>
        </button>
        <vx-menu #tagMenu="ngMenu">
          <ng-template ngMenuContent>
            @for (tag of available(); track tag.id) {
              <button
                vxMenuItem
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
        </vx-menu>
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
  /** Without the actions to add and remove tags. */
  readonly readonly = input(false, { transform: booleanAttribute });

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
