import {
  CdkDrag,
  CdkDragDrop,
  CdkDragHandle,
  CdkDropList,
  moveItemInArray,
} from '@angular/cdk/drag-drop';
import {
  booleanAttribute,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { PropertyDefinition, SelectOption } from '@vuestra/properties/api';

/**
 * Property definitions in their order, with their type, whether they are
 * required and their unit or options. When `editable`, they can be dragged
 * into a new order (`reorder` emits all keys in the new order), edited and
 * removed. Renders nothing without definitions.
 */
@Component({
  selector: 'property-definitions-list',
  imports: [
    Button,
    CdkDrag,
    CdkDragHandle,
    CdkDropList,
    Icon,
    Tag,
    TranslocoDirective,
  ],
  template: `
    <ul
      *transloco="let t; prefix: 'properties'"
      cdkDropList
      class="divide-border flex flex-col divide-y"
      [cdkDropListDisabled]="!editable()"
      (cdkDropListDropped)="onReorder($event)"
    >
      @for (def of definitions(); track def.key) {
        @let name = { name: def.name };
        <li
          cdkDrag
          cdkDragLockAxis="y"
          class="bg-background flex items-center gap-2 py-2"
          data-test="property-definition"
        >
          @if (editable()) {
            <button
              cdkDragHandle
              class="cursor-grab"
              size="icon-s"
              type="button"
              variant="none"
              vx-button
              [attr.aria-label]="t('definitionsList.move', name)"
            >
              <vx-icon>drag_indicator</vx-icon>
            </button>
          }
          <div class="flex min-w-0 grow flex-col gap-0.5">
            <span class="flex flex-wrap items-center gap-2">
              <span class="truncate text-sm font-medium">{{ def.name }}</span>
              <vx-tag variant="secondary">{{ t('types.' + def.type) }}</vx-tag>
              @if (def.required) {
                <vx-tag variant="info">
                  {{ t('definitionsList.required') }}
                </vx-tag>
              }
            </span>
            @if (details(def); as details) {
              <span class="text-muted-foreground truncate text-xs">
                {{ details }}
              </span>
            }
            @if (def.description) {
              <span class="text-muted-foreground truncate text-xs">
                {{ def.description }}
              </span>
            }
          </div>
          @if (editable()) {
            <button
              size="icon-s"
              type="button"
              variant="none"
              vx-button
              [attr.aria-label]="t('definitionsList.edit', name)"
              (click)="edit.emit(def)"
            >
              <vx-icon>edit</vx-icon>
            </button>
            <button
              size="icon-s"
              type="button"
              variant="none"
              vx-button
              [attr.aria-label]="t('definitionsList.remove', name)"
              (click)="remove.emit(def)"
            >
              <vx-icon>delete</vx-icon>
            </button>
          }
        </li>
      }
    </ul>
  `,
})
export class PropertyDefinitionsList {
  readonly definitions = input.required<readonly PropertyDefinition[]>();
  readonly editable = input(false, { transform: booleanAttribute });

  readonly edit = output<PropertyDefinition>();
  readonly remove = output<PropertyDefinition>();
  /** All keys in the new order. */
  readonly reorder = output<string[]>();

  private readonly keys = computed(() =>
    this.definitions().map(def => def.key)
  );

  /** Option labels of selections, the unit of numbers. */
  protected details(def: PropertyDefinition): string {
    const { options, unit } = def as {
      options?: SelectOption[];
      unit?: string;
    };
    if (options?.length) {
      return options.map(option => option.label).join(', ');
    }
    return unit ?? '';
  }

  protected onReorder(event: CdkDragDrop<unknown>): void {
    if (event.previousIndex === event.currentIndex) return;
    const keys = [...this.keys()];
    moveItemInArray(keys, event.previousIndex, event.currentIndex);
    this.reorder.emit(keys);
  }
}
