import { Component, computed, inject, Injector, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { form, FormField, maxLength } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import {
  Dialog,
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { EmptyState } from '@vuestra/components/empty-state';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { NotificationBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { Tag } from '@vuestra/components/tag';
import { Textarea } from '@vuestra/components/textarea';
import { injectQuery, keepPreviousData, QueryClient } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  AddWatchlistEntryDto,
  SecurityDto,
  WATCHLIST_NOTES_MAX_LENGTH,
  WatchlistGroupDto,
} from '@vuestra/finances/api';
import { SecurityAvatar } from '@vuestra/finances/ui';
import {
  SECURITIES_KEYS,
  SecuritiesApiService,
} from '@vuestra/finances/data-access';
import { truthy } from '@vuestra/utilities/rxjs';
import { debounceTime, distinctUntilChanged, lastValueFrom, map } from 'rxjs';
import { SecurityDialog, SecurityDialogData } from '../security-dialog';

export interface AddToWatchlistDialogData {
  /** Ids of the securities already on the watchlist; they can't be added. */
  watchedIds: string[];
  /** The groups of the watchlist in their order; none if not given. */
  groups?: WatchlistGroupDto[];
  /** Ids of the groups chosen in advance, e.g. the group of the filter. */
  groupIds?: string[];
}

/**
 * Selects a security to add to the watchlist, optionally with groups and a
 * note.
 * Existing securities are searched by ticker, ISIN or name; those already on
 * the watchlist are shown, but can't be selected. A security that doesn't
 * exist yet can be created and is selected right away. Closes with the
 * security and its groups; adding it to the watchlist is up to the caller.
 */
@Component({
  selector: 'add-to-watchlist-dialog',
  imports: [
    Button,
    DialogImports,
    EmptyState,
    FormField,
    FormFieldImports,
    FormsModule,
    Icon,
    Input,
    NotificationBox,
    SecurityAvatar,
    Select,
    SkeletonComponent,
    Tag,
    Textarea,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-add-to-watchlist'">
      <div icon="visibility" vx-dialog-title>{{ t('title') }}</div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-3">
          <div class="grid grid-cols-[1fr_auto] gap-x-2">
            <input
              type="search"
              vxInput
              [attr.aria-label]="t('search')"
              [placeholder]="t('search')"
              [(ngModel)]="search"
            />
            <button
              type="button"
              variant="outline"
              vx-button
              (click)="create()"
            >
              <vx-icon>add</vx-icon>
              {{ t('create-security') }}
            </button>
          </div>

          @if (query.error(); as error) {
            <vx-notification-box type="error">
              {{ error.message }}
            </vx-notification-box>
          } @else if (query.isPending()) {
            <div class="flex flex-col gap-2">
              @for (i of [1, 2, 3]; track i) {
                <vx-skeleton height="2.5rem" width="100%" />
              }
            </div>
          } @else {
            <div
              class="flex max-h-80 flex-col gap-1 overflow-y-auto"
              role="radiogroup"
              [attr.aria-label]="t('securities')"
            >
              @for (security of securities(); track security.id) {
                @let watched = isWatched(security);
                <label
                  class="flex items-center gap-3 rounded-md px-2 py-2"
                  [class.cursor-not-allowed]="watched"
                  [class.cursor-pointer]="!watched"
                  [class.opacity-50]="watched"
                >
                  <input
                    name="watchlist-security"
                    type="radio"
                    [checked]="selected() === security.id"
                    [disabled]="watched"
                    [value]="security.id"
                    (change)="selected.set(security.id)"
                  />
                  <security-avatar
                    [hasIcon]="security.hasIcon"
                    [name]="security.name"
                    [securityId]="security.id"
                    [ticker]="security.ticker"
                  />
                  <span class="flex min-w-0 grow flex-col">
                    <span class="flex items-center gap-2">
                      <span class="font-medium">{{ security.ticker }}</span>
                      <span class="truncate">{{ security.name }}</span>
                    </span>
                    <span class="text-muted-foreground text-xs">
                      {{ security.currency }}
                      @if (security.isin) {
                        · {{ security.isin }}
                      }
                      @if (security.exchangeOperatingMic) {
                        · {{ security.exchangeOperatingMic }}
                      }
                    </span>
                  </span>
                  @if (watched) {
                    <vx-tag>{{ t('watched') }}</vx-tag>
                  }
                </label>
              } @empty {
                <vx-empty-state
                  icon="search_off"
                  [actionText]="t('create-security')"
                  [text]="t('no-securities-description')"
                  [title]="t('no-securities')"
                  (actionClick)="create()"
                />
              }
            </div>
          }

          @if (groups.length > 0) {
            <vx-form-field>
              <label for="add-to-watchlist-groups" vxLabel>
                {{ t('groups') }}
              </label>
              <vx-select
                bindLabel="name"
                bindValue="id"
                id="add-to-watchlist-groups"
                multiple
                [items]="groups"
                [placeholder]="t('no-groups')"
                [searchable]="false"
                [value]="groupIds()"
                (valueChange)="groupIds.set($event ?? [])"
              />
              <vx-hint>{{ t('groups-hint') }}</vx-hint>
            </vx-form-field>
          }

          <vx-form-field>
            <label for="add-to-watchlist-notes" vxLabel>
              {{ t('notes') }}
            </label>
            <textarea
              id="add-to-watchlist-notes"
              rows="3"
              vxTextarea
              [formField]="notesForm.notes"
              [placeholder]="t('notes-placeholder')"
            ></textarea>
            <vx-hint>
              {{
                t('notes-hint', {
                  length: notesModel().notes.length,
                  max: notesMaxLength,
                })
              }}
            </vx-hint>
          </vx-form-field>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          (click)="dialogRef.close(null)"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="button"
          vx-button
          [disabled]="!selected() || notesForm().invalid()"
          (click)="add()"
        >
          <vx-icon>visibility</vx-icon>
          {{ t('add') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class AddToWatchlistDialog {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(Dialog);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(SecuritiesApiService);
  protected readonly dialogRef =
    inject<DialogRef<AddWatchlistEntryDto | null>>(DialogRef);
  private readonly data = inject<AddToWatchlistDialogData>(DIALOG_DATA);

  protected readonly notesMaxLength = WATCHLIST_NOTES_MAX_LENGTH;
  protected readonly notesModel = signal({ notes: '' });
  protected readonly notesForm = form(this.notesModel, path => {
    maxLength(path.notes, WATCHLIST_NOTES_MAX_LENGTH);
  });

  protected readonly groups = this.data.groups ?? [];
  /** Ids of the chosen groups; those that don't exist are dropped. */
  protected readonly groupIds = signal<string[]>(
    (this.data.groupIds ?? []).filter(id =>
      this.groups.some(group => group.id === id)
    )
  );

  private readonly watchedIds = new Set(this.data.watchedIds);

  protected readonly search = signal('');
  /** The search sent to the API, once typing paused. */
  private readonly term = toSignal(
    toObservable(this.search).pipe(
      debounceTime(200),
      map(search => search.trim()),
      distinctUntilChanged()
    ),
    { initialValue: '' }
  );
  /** Id of the selected security. */
  protected readonly selected = signal<string | null>(null);
  /** The security created in this dialog, listed even if not matching. */
  private readonly created = signal<SecurityDto | null>(null);

  protected readonly query = injectQuery(() => ({
    queryKey: SECURITIES_KEYS.search(this.term()),
    queryFn: () => {
      const search = this.term();
      return lastValueFrom(this.service.read(search ? { search } : undefined));
    },
    placeholderData: keepPreviousData,
  }));

  /** Matching securities by ticker; a created one comes first. */
  protected readonly securities = computed(() => {
    const created = this.created();
    const found = [...(this.query.data()?.data ?? [])]
      .filter(security => security.id !== created?.id)
      .sort((a, b) => a.ticker.localeCompare(b.ticker));
    return created ? [created, ...found] : found;
  });

  protected isWatched(security: SecurityDto): boolean {
    return this.watchedIds.has(security.id);
  }

  add() {
    const securityId = this.selected();
    if (!securityId || this.notesForm().invalid()) {
      return;
    }
    const notes = this.notesModel().notes.trim();
    this.dialogRef.close({
      securityId,
      groupIds: this.groupIds(),
      ...(notes ? { notes } : {}),
    });
  }

  create() {
    this.dialogService
      .open<SecurityDto | null, SecurityDialogData>(SecurityDialog, {
        data: {},
        width: '640px',
        injector: this.injector,
      })
      .closed.pipe(truthy())
      .subscribe(security => {
        this.created.set(security);
        this.selected.set(security.id);
        this.queryClient.invalidateQueries({
          queryKey: SECURITIES_KEYS.all(),
        });
      });
  }
}
