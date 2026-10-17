import {
  CdkDrag,
  CdkDragDrop,
  CdkDragHandle,
  CdkDropList,
  moveItemInArray,
} from '@angular/cdk/drag-drop';
import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { Button } from '@eam-js/components/button';
import { Checkbox } from '@eam-js/components/checkbox';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationBox } from '@eam-js/components/notification';
import { Textarea } from '@eam-js/components/textarea';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { WorkflowStateDto } from '@eam-js/projects/api';
import {
  KanbanBoardSettings,
  newSwimlane,
  settingsSchema,
  toSettings,
  toSettingsModel,
} from './kanban-board-settings-model';

export interface KanbanBoardSettingsDialogData {
  /** Workflow states of the project; they are the possible columns. */
  states: WorkflowStateDto[];
  /** Board to edit; without one, a new board is created. */
  board?: KanbanBoardSettings | null;
  /** Saves the edited settings; the dialog shows the error if it fails. */
  save: (settings: KanbanBoardSettings) => Promise<unknown>;
}

/**
 * Creates or edits the settings of a Kanban board: its filter, its visible
 * columns with their WIP limits and its swimlanes. Saves them with the given `save` and
 * closes with the saved settings, or with `null` if cancelled. Stays open and
 * shows the error, e.g. an invalid filter string, if saving fails.
 */
@Component({
  selector: 'kanban-board-settings-dialog',
  imports: [
    CdkDrag,
    CdkDragHandle,
    CdkDropList,
    FormField,
    FormRoot,
    Button,
    Checkbox,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    Textarea,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'projects.kanbanBoardSettingsDialog'"
      vxDialogForm
      [formRoot]="form"
    >
      <div icon="view_kanban" vx-dialog-title>
        {{ t(data.board ? 'editTitle' : 'createTitle') }}
      </div>

      <div class="flex flex-col gap-4" vx-dialog-content>
        @if (error()) {
          <vx-notification-box type="error">{{ error() }}</vx-notification-box>
        }

        <vx-form-field>
          <label for="board-name" vxLabel>{{ t('name') }}</label>
          <input id="board-name" type="text" vxInput [formField]="form.name" />
        </vx-form-field>

        <vx-form-field>
          <label for="board-description" vxLabel>
            {{ t('description') }}
          </label>
          <textarea
            id="board-description"
            rows="2"
            vxTextarea
            [formField]="form.description"
          ></textarea>
        </vx-form-field>

        <vx-form-field>
          <label for="board-filter" vxLabel>{{ t('boardFilter') }}</label>
          <input
            id="board-filter"
            type="text"
            vxInput
            [formField]="form.filterString"
            [placeholder]="t('filterStringPlaceholder')"
          />
          <vx-hint>{{ t('boardFilterHint') }}</vx-hint>
        </vx-form-field>

        <section class="flex flex-col gap-2">
          <h3 class="vx-text-sm font-medium">{{ t('columns') }}</h3>
          <span class="vx-text-muted-xs">{{ t('columnsHint') }}</span>

          @for (column of form.columns; track column) {
            <div class="grid grid-cols-[1fr_10rem] items-start gap-2">
              <div class="flex h-9 items-center gap-2">
                <vx-checkbox
                  [formField]="column.visible"
                  [id]="'board-column-' + $index"
                />
                <label
                  class="flex items-center gap-2"
                  vxLabel
                  [for]="'board-column-' + $index"
                >
                  <span
                    class="bg-muted size-3 rounded-full"
                    [style.background-color]="column.color().value() || null"
                  ></span>
                  {{ column.name().value() }}
                </label>
              </div>
              <vx-form-field>
                <input
                  step="1"
                  type="number"
                  vxInput
                  [attr.aria-label]="
                    t('wipLimitOf', { column: column.name().value() })
                  "
                  [formField]="column.wipLimit"
                  [placeholder]="t('noWipLimit')"
                />
              </vx-form-field>
            </div>
          }

          @if (form.columns().errors()[0]; as error) {
            <vx-error>{{ error.message }}</vx-error>
          }
        </section>

        <section class="flex flex-col gap-2">
          <h3 class="vx-text-sm font-medium">{{ t('swimlanes') }}</h3>
          <span class="vx-text-muted-xs">{{ t('swimlanesHint') }}</span>

          <div
            cdkDropList
            class="flex flex-col gap-2"
            (cdkDropListDropped)="onReorder($event)"
          >
            @for (swimlane of form.swimlanes; track swimlane) {
              <div
                cdkDrag
                cdkDragLockAxis="y"
                class="bg-background grid grid-cols-[auto_1fr_1fr_auto] items-start gap-2"
              >
                <button
                  cdkDragHandle
                  class="cursor-grab"
                  size="icon"
                  type="button"
                  variant="none"
                  vx-button
                  [attr.aria-label]="t('moveSwimlane')"
                >
                  <vx-icon>drag_indicator</vx-icon>
                </button>
                <vx-form-field>
                  <input
                    type="text"
                    vxInput
                    [attr.aria-label]="t('swimlaneName')"
                    [formField]="swimlane.name"
                    [placeholder]="t('swimlaneName')"
                  />
                </vx-form-field>
                <vx-form-field>
                  <input
                    type="text"
                    vxInput
                    [attr.aria-label]="t('filterString')"
                    [formField]="swimlane.filterString"
                    [placeholder]="t('filterStringPlaceholder')"
                  />
                </vx-form-field>
                <button
                  size="icon"
                  type="button"
                  variant="none"
                  vx-button
                  [attr.aria-label]="t('removeSwimlane')"
                  (click)="removeSwimlane($index)"
                >
                  <vx-icon>close</vx-icon>
                </button>
              </div>
            }
          </div>

          <button
            class="self-start"
            size="sm"
            type="button"
            variant="outline"
            vx-button
            (click)="addSwimlane()"
          >
            <vx-icon>add</vx-icon>
            {{ t('addSwimlane') }}
          </button>
        </section>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="form().submitting()"
          (click)="dialogRef.close(null)"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="form().submitting()"
          [loading]="form().submitting()"
        >
          <vx-icon>{{ data.board ? 'save' : 'add' }}</vx-icon>
          {{ t(data.board ? 'save' : 'create') }}
        </button>
      </div>
    </form>
  `,
})
export class KanbanBoardSettingsDialog {
  private readonly transloco = inject(TranslocoService);
  protected readonly dialogRef =
    inject<DialogRef<KanbanBoardSettings | null>>(DialogRef);
  protected readonly data = inject<KanbanBoardSettingsDialogData>(DIALOG_DATA);

  protected readonly error = signal('');

  protected readonly model = signal(
    toSettingsModel(this.data.states, this.data.board)
  );

  protected readonly form = form(
    this.model,
    settingsSchema({
      noVisibleColumn: () =>
        this.transloco.translate(
          'projects.kanbanBoardSettingsDialog.noVisibleColumn'
        ),
      wholeNumber: () =>
        this.transloco.translate(
          'projects.kanbanBoardSettingsDialog.wholeNumber'
        ),
    }),
    {
      submission: {
        action: async f => {
          const settings = toSettings(f().value());
          this.error.set('');
          try {
            await this.data.save(settings);
            this.dialogRef.close(settings);
          } catch (err: unknown) {
            this.error.set((err as ApiError).message);
          }
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  addSwimlane() {
    this.form
      .swimlanes()
      .value.update(swimlanes => [...swimlanes, newSwimlane()]);
  }

  removeSwimlane(index: number) {
    this.form
      .swimlanes()
      .value.update(swimlanes => swimlanes.filter((_, i) => i !== index));
  }

  protected onReorder(event: CdkDragDrop<unknown>) {
    if (event.previousIndex === event.currentIndex) {
      return;
    }
    this.form.swimlanes().value.update(swimlanes => {
      const reordered = [...swimlanes];
      moveItemInArray(reordered, event.previousIndex, event.currentIndex);
      return reordered;
    });
  }
}
