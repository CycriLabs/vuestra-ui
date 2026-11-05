import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { CategoryDto } from '@vuestra/finances/api';
import { buildCategoryTree } from '../category-tree';
import { TransactionCategory } from './transaction-category';

/** Menu value of the entry that removes the category. */
const CLEAR = 'clear';

/**
 * The category of a transaction as a button that opens a menu to pick
 * another category or to remove it. The button is left out of the tab order,
 * as it is placed in rows of a list that is navigated with the arrow keys.
 */
@Component({
  selector: 'transaction-category-picker',
  imports: [
    NgTemplateOutlet,
    Icon,
    MenuImports,
    TranslocoDirective,
    TransactionCategory,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <button
        class="focus-visible:outline-ring flex max-w-full cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default"
        tabindex="-1"
        type="button"
        [attr.aria-label]="t('sec-transactions.change-category')"
        [disabled]="disabled()"
        [vxMenuTrigger]="menu"
        (click)="$event.stopPropagation()"
        (keydown)="$event.stopPropagation()"
      >
        <transaction-category class="min-w-0" [category]="category()" />
      </button>

      <vx-menu #menu="ngMenu" (itemSelected)="onSelect($event)">
        <ng-template ngMenuContent>
          @for (group of groups(); track group.classification) {
            @if (!$first) {
              <vx-menu-separator />
            }
            <vx-menu-label>
              {{ t('category-classifications.' + group.classification) }}
            </vx-menu-label>
            @for (node of group.nodes; track node.category.id) {
              <ng-container
                [ngTemplateOutlet]="item"
                [ngTemplateOutletContext]="{ $implicit: node.category }"
              />
              @for (child of node.children; track child.id) {
                <ng-container
                  [ngTemplateOutlet]="item"
                  [ngTemplateOutletContext]="{
                    $implicit: child,
                    nested: true,
                  }"
                />
              }
            }
          }

          @if (category()) {
            <vx-menu-separator />
            <button
              type="button"
              variant="destructive"
              vxMenuItem
              [value]="clear"
            >
              <vx-icon size="s">close</vx-icon>
              {{ t('sec-transactions.remove-category') }}
            </button>
          }

          <ng-template #item let-nested="nested" let-option>
            <button
              type="button"
              vxMenuItem
              [class.pl-6]="nested"
              [value]="option.id"
            >
              <transaction-category [category]="option" />
              @if (option.id === category()?.id) {
                <vx-icon class="ml-auto" size="s">check</vx-icon>
              }
            </button>
          </ng-template>
        </ng-template>
      </vx-menu>
    </ng-container>
  `,
})
export class TransactionCategoryPicker {
  readonly category = input<CategoryDto | null>();
  readonly categories = input.required<CategoryDto[]>();
  readonly disabled = input(false, { transform: booleanAttribute });

  /** The picked category, `null` to remove it. */
  readonly categoryChange = output<CategoryDto | null>();

  protected readonly clear = CLEAR;
  protected readonly groups = computed(() =>
    buildCategoryTree(this.categories())
  );

  protected onSelect(value: string) {
    if (value === CLEAR) {
      this.categoryChange.emit(null);
      return;
    }
    const category = this.categories().find(c => c.id === value);
    if (category && category.id !== this.category()?.id) {
      this.categoryChange.emit(category);
    }
  }
}
