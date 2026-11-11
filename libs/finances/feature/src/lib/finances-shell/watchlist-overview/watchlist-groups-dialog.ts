import {
  CdkDrag,
  CdkDragDrop,
  CdkDragHandle,
  CdkDropList,
  moveItemInArray,
} from '@angular/cdk/drag-drop';
import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  Injector,
  signal,
} from '@angular/core';
import {
  form,
  FormField,
  maxLength,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
import { AutofocusDirective } from '@vuestra/components/autofocus';
import { Button } from '@vuestra/components/button';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { DialogImports, DialogRef } from '@vuestra/components/dialog';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { WatchlistGroupDto } from '@vuestra/finances/api';
import { truthy } from '@vuestra/utilities/rxjs';
import { DUPLICATE_GROUP_NAME, WatchlistStore } from './watchlist.store';

const I18N = 'finances.sec-watchlist.groups';

/** Maximum length of a group name, as in the backend. */
export const GROUP_NAME_MAX_LENGTH = 100;

/**
 * Creates, renames, deletes and orders the groups of the watchlist. Each
 * change is saved right away through the {@link WatchlistStore} of the
 * overview, which has to be reachable through the injector of the dialog.
 * Groups are reordered by dragging their handle or with the arrow keys on it.
 */
@Component({
  selector: 'watchlist-groups-dialog',
  imports: [
    AutofocusDirective,
    Button,
    CdkDrag,
    CdkDragHandle,
    CdkDropList,
    DialogImports,
    FormField,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-watchlist.groups'">
      <div icon="folder" vx-dialog-title>{{ t('manage-title') }}</div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-4">
          <form
            class="grid grid-cols-[1fr_auto] items-start gap-2"
            data-test="create-group"
            (submit)="onCreate($event)"
          >
            <vx-form-field>
              <input
                type="text"
                vxInput
                [attr.aria-label]="t('new-name')"
                [formField]="createForm.name"
                [placeholder]="t('new-name')"
              />
              @if (createForm.name().errors()[0]?.kind === 'duplicate') {
                <vx-error>{{ t('duplicate') }}</vx-error>
              }
            </vx-form-field>
            <button
              type="submit"
              variant="outline"
              vx-button
              [loading]="store.createGroupMutation.isPending()"
            >
              <vx-icon>add</vx-icon> {{ t('create') }}
            </button>
          </form>

          @if (store.groups().length > 0) {
            <ul
              cdkDropList
              class="flex flex-col gap-1"
              [attr.aria-label]="t('list')"
              (cdkDropListDropped)="onDrop($event)"
            >
              @for (group of store.groups(); track group.id) {
                <li
                  cdkDrag
                  cdkDragLockAxis="y"
                  class="bg-background flex items-start gap-2 rounded-md"
                  data-test="group"
                  [cdkDragDisabled]="editing() !== null"
                >
                  <button
                    cdkDragHandle
                    class="cursor-grab"
                    size="icon"
                    type="button"
                    variant="none"
                    vx-button
                    [attr.aria-label]="t('move', { name: group.name })"
                    [attr.data-group-handle]="group.id"
                    [disabled]="editing() !== null"
                    (keydown)="onMoveKey($event, $index)"
                  >
                    <vx-icon>drag_indicator</vx-icon>
                  </button>

                  @if (editing()?.id === group.id) {
                    <form
                      class="flex grow items-start gap-1"
                      data-test="rename-group"
                      (keydown.escape)="onCancelRename($event)"
                      (submit)="onRename($event, group)"
                    >
                      <vx-form-field class="grow">
                        <input
                          type="text"
                          vxAutofocus
                          vxInput
                          [attr.aria-label]="t('name')"
                          [formField]="renameForm.name"
                        />
                        @if (
                          renameForm.name().errors()[0]?.kind === 'duplicate'
                        ) {
                          <vx-error>{{ t('duplicate') }}</vx-error>
                        }
                      </vx-form-field>
                      <button
                        size="icon"
                        type="submit"
                        variant="none"
                        vx-button
                        [attr.aria-label]="t('save-name')"
                        [loading]="store.renameGroupMutation.isPending()"
                      >
                        <vx-icon>check</vx-icon>
                      </button>
                      <button
                        size="icon"
                        type="button"
                        variant="none"
                        vx-button
                        [attr.aria-label]="t('cancel-rename')"
                        (click)="editing.set(null)"
                      >
                        <vx-icon>close</vx-icon>
                      </button>
                    </form>
                  } @else {
                    <span class="flex min-w-0 grow flex-col self-center">
                      <span class="truncate font-medium">{{ group.name }}</span>
                      <span class="text-muted-foreground text-xs">
                        {{ t('entry-count', { count: group.entryCount }) }}
                      </span>
                    </span>
                    <button
                      size="icon"
                      type="button"
                      variant="none"
                      vx-button
                      [attr.aria-label]="t('rename', { name: group.name })"
                      [disabled]="editing() !== null"
                      (click)="onStartRename(group)"
                    >
                      <vx-icon>edit</vx-icon>
                    </button>
                    <button
                      size="icon"
                      type="button"
                      variant="none"
                      vx-button
                      [attr.aria-label]="t('delete', { name: group.name })"
                      [disabled]="editing() !== null"
                      [loading]="deleting(group)"
                      (click)="onDelete(group)"
                    >
                      <vx-icon>delete</vx-icon>
                    </button>
                  }
                </li>
              }
            </ul>
          } @else {
            <p class="text-muted-foreground text-sm">{{ t('none') }}</p>
          }
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          (click)="dialogRef.close()"
        >
          {{ t('close') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class WatchlistGroupsDialog {
  private readonly injector = inject(Injector);
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  private readonly confirmationService = inject(ConfirmationService);
  protected readonly store = inject(WatchlistStore);
  protected readonly dialogRef = inject<DialogRef<void>>(DialogRef);

  /** Names the backend rejected as duplicates, e.g. created in parallel. */
  private readonly takenNames = signal<ReadonlySet<string>>(new Set());

  protected readonly createModel = signal({ name: '' });
  protected readonly createForm = form(this.createModel, path => {
    required(path.name);
    maxLength(path.name, GROUP_NAME_MAX_LENGTH);
    validate(path.name, ({ value }) => this.nameError(value(), null));
  });

  /** The group whose name is edited. */
  protected readonly editing = signal<WatchlistGroupDto | null>(null);
  protected readonly renameModel = signal({ name: '' });
  protected readonly renameForm = form(this.renameModel, path => {
    required(path.name);
    maxLength(path.name, GROUP_NAME_MAX_LENGTH);
    validate(path.name, ({ value }) =>
      this.nameError(value(), this.editing()?.id ?? null)
    );
  });

  protected deleting(group: WatchlistGroupDto): boolean {
    return (
      this.store.deleteGroupMutation.isPending() &&
      this.store.deleteGroupMutation.variables()?.id === group.id
    );
  }

  onCreate(event: Event) {
    event.preventDefault();
    submit(this.createForm, async field => {
      const name = field.name().value().trim();
      try {
        await this.store.createGroupMutation.mutateAsync(name);
        this.createForm().reset({ name: '' });
      } catch (error) {
        this.rejected(name, error);
      }
    });
  }

  onStartRename(group: WatchlistGroupDto) {
    this.renameForm().reset({ name: group.name });
    this.editing.set(group);
  }

  onCancelRename(event: Event) {
    // the dialog stays open
    event.stopPropagation();
    this.editing.set(null);
  }

  onRename(event: Event, group: WatchlistGroupDto) {
    event.preventDefault();
    submit(this.renameForm, async field => {
      const name = field.name().value().trim();
      if (name === group.name) {
        this.editing.set(null);
        return;
      }
      try {
        await this.store.renameGroupMutation.mutateAsync({ group, name });
        this.editing.set(null);
      } catch (error) {
        this.rejected(name, error);
      }
    });
  }

  onDelete(group: WatchlistGroupDto) {
    this.confirmationService
      .open({
        title: `${I18N}.delete-title`,
        message: `${I18N}.delete-message`,
        params: { name: group.name },
      })
      .pipe(truthy())
      .subscribe(() => this.store.deleteGroupMutation.mutate(group));
  }

  onDrop(event: CdkDragDrop<unknown>) {
    this.move(event.previousIndex, event.currentIndex);
  }

  /** Moves the group of the focused handle with the up and down keys. */
  onMoveKey(event: KeyboardEvent, index: number) {
    const target =
      event.key === 'ArrowUp'
        ? index - 1
        : event.key === 'ArrowDown'
          ? index + 1
          : null;
    if (target === null) {
      return;
    }
    event.preventDefault();
    const group = this.store.groups()[index];
    if (this.move(index, target)) {
      // the moved handle loses the focus
      afterNextRender(
        () =>
          this.element
            .querySelector<HTMLElement>(`[data-group-handle="${group.id}"]`)
            ?.focus(),
        { injector: this.injector }
      );
    }
  }

  private move(from: number, to: number): boolean {
    const groupIds = this.store.groups().map(group => group.id);
    if (from === to || to < 0 || to >= groupIds.length) {
      return false;
    }
    moveItemInArray(groupIds, from, to);
    this.store.reorderGroupsMutation.mutate(groupIds);
    return true;
  }

  /** A blank name or the name of another group. */
  private nameError(name: string, exceptId: string | null) {
    if (name.length > 0 && !name.trim()) {
      return { kind: 'required' as const };
    }
    return this.isTaken(name, exceptId)
      ? { kind: 'duplicate' as const }
      : undefined;
  }

  private isTaken(name: string, exceptId: string | null): boolean {
    const normalized = name.trim().toLowerCase();
    if (!normalized) {
      return false;
    }
    if (
      exceptId !== null &&
      this.editing()?.name.toLowerCase() === normalized
    ) {
      return false;
    }
    return (
      this.takenNames().has(normalized) ||
      this.store
        .groups()
        .some(
          group =>
            group.id !== exceptId && group.name.toLowerCase() === normalized
        )
    );
  }

  /** Shows a name the backend rejected as duplicate at its field. */
  private rejected(name: string, error: unknown) {
    if (error instanceof ApiError && error.status === DUPLICATE_GROUP_NAME) {
      this.takenNames.update(names => new Set([...names, name.toLowerCase()]));
    }
  }
}
