import {
  CdkDrag,
  CdkDragDrop,
  CdkDragHandle,
  CdkDropList,
  moveItemInArray,
} from '@angular/cdk/drag-drop';
import { Component, computed, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { PropertyDefinitionModel } from '@vuestra/properties/api';

type OptionsField = FieldTree<PropertyDefinitionModel['options']>;

/**
 * The options of a selection property: add, rename, remove and reorder them.
 * New options have no value yet; the backend creates it from the label.
 */
@Component({
  selector: 'property-options-editor',
  imports: [
    Button,
    CdkDrag,
    CdkDragHandle,
    CdkDropList,
    FormField,
    FormFieldImports,
    Icon,
    Input,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'properties.definitionForm'">
      <span class="text-sm font-medium">{{ t('options') }}</span>
      <div
        cdkDropList
        class="flex flex-col gap-2"
        (cdkDropListDropped)="onReorder($event)"
      >
        @for (option of field(); track option) {
          <div
            cdkDrag
            cdkDragLockAxis="y"
            class="bg-background grid grid-cols-[auto_1fr_auto] items-start gap-2"
            data-test="property-option"
          >
            <button
              cdkDragHandle
              class="cursor-grab"
              size="icon"
              type="button"
              variant="none"
              vx-button
              [attr.aria-label]="t('moveOption')"
            >
              <vx-icon>drag_indicator</vx-icon>
            </button>
            <vx-form-field>
              <input
                type="text"
                vxInput
                [attr.aria-label]="t('optionLabel')"
                [formField]="option.label"
                [id]="idPrefix() + '-' + $index"
                [placeholder]="t('optionLabel')"
              />
              @if (option.label().errors()[0]?.kind === 'duplicate') {
                <vx-error>{{ t('duplicateOption') }}</vx-error>
              }
            </vx-form-field>
            <button
              size="icon"
              type="button"
              variant="none"
              vx-button
              [attr.aria-label]="t('removeOption')"
              (click)="remove($index)"
            >
              <vx-icon>delete</vx-icon>
            </button>
          </div>
        }
      </div>
      @if (empty()) {
        <span
          class="text-xs"
          [class.text-destructive]="field()().touched()"
          [class.text-muted-foreground]="!field()().touched()"
        >
          {{ t('noOptions') }}
        </span>
      }
      <button
        class="self-start"
        data-test="add-option"
        size="sm"
        type="button"
        variant="outline"
        vx-button
        (click)="add()"
      >
        <vx-icon>add</vx-icon> {{ t('addOption') }}
      </button>
    </ng-container>
  `,
  host: { class: 'flex flex-col gap-2' },
})
export class PropertyOptionsEditor {
  readonly field = input.required<OptionsField>();
  /** Prefix of the label inputs' IDs. */
  readonly idPrefix = input('property-option');

  protected readonly empty = computed(
    () => this.field()().value().length === 0
  );

  protected add(): void {
    this.field()().value.update(options => [
      ...options,
      { value: null, label: '' },
    ]);
  }

  protected remove(index: number): void {
    this.field()().markAsTouched();
    this.field()().value.update(options =>
      options.filter((_, i) => i !== index)
    );
  }

  protected onReorder(event: CdkDragDrop<unknown>): void {
    if (event.previousIndex === event.currentIndex) return;
    this.field()().value.update(options => {
      const reordered = [...options];
      moveItemInArray(reordered, event.previousIndex, event.currentIndex);
      return reordered;
    });
  }
}
