import { Component, computed, inject, signal } from '@angular/core';
import { createPayload } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import { Icon } from '@eam-js/components/icon';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationBox } from '@eam-js/components/notification';
import { RadioButton, RadioGroup } from '@eam-js/components/radio-group';
import { ApiError } from '@eam-js/core/http';
import { translateObjectSignal, TranslocoDirective } from '@eam-js/core/i18n';
import { CategoryDto } from '@eam-js/finances/api';
import { CategoriesApiService } from '@eam-js/finances/data-access';
import { TransactionCategory } from '@eam-js/finances/ui';
import { indicate } from '@eam-js/utilities/rxjs';

export interface MoveCategoryDialogData {
  entity: CategoryDto;
  /** All categories, to offer the possible root categories. */
  categories: CategoryDto[];
}

/** Radio value for making the category a root category. */
const ROOT = 'ROOT';

/**
 * Moves a category below another root category of the same classification,
 * or makes it a root category.
 */
@Component({
  selector: 'move-category-dialog',
  imports: [
    Button,
    DialogImports,
    Icon,
    LoadingButtonDirective,
    NotificationBox,
    RadioButton,
    RadioGroup,
    TranslocoDirective,
    TransactionCategory,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-settings'">
      <div eamx-dialog-title icon="drive_file_move">
        {{ t('move-category-title', { name: label() }) }}
      </div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-3">
          @if (error()) {
            <eamx-notification-box type="error">
              {{ error() }}
            </eamx-notification-box>
          }

          @if (hasChildren()) {
            <eamx-notification-box type="info">
              {{ t('move-category-has-children') }}
            </eamx-notification-box>
          }

          <span class="eamx-text-muted-xs" id="move-category-target">
            {{ t('move-category-hint') }}
          </span>
          <eamx-radio-group
            ariaLabelledby="move-category-target"
            [(value)]="target"
          >
            <eamx-radio-button [value]="root">
              {{ t('move-category-to-root') }}
            </eamx-radio-button>
            @if (!hasChildren()) {
              @for (category of targets(); track category.id) {
                <eamx-radio-button [value]="category.id">
                  <transaction-category [category]="category" />
                </eamx-radio-button>
              }
            }
          </eamx-radio-group>
        </div>
      </div>

      <div align="end" eamx-dialog-actions>
        <button
          eamx-button
          type="button"
          variant="outline"
          [disabled]="loading()"
          (click)="dialogRef.close(false)"
        >
          {{ t('cancel') }}
        </button>
        <button
          eamx-button
          type="button"
          [disabled]="loading() || unchanged()"
          [loading]="loading()"
          (click)="move()"
        >
          <eamx-icon>drive_file_move</eamx-icon>
          {{ t('move-category') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class MoveCategoryDialog {
  private readonly service = inject(CategoriesApiService);
  protected readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  private readonly data = inject<MoveCategoryDialogData>(DIALOG_DATA);
  private readonly translations = translateObjectSignal('category');

  protected readonly root = ROOT;
  protected readonly target = signal<string | null>(
    this.data.entity.parentId ?? ROOT
  );
  readonly loading = signal(false);
  readonly error = signal('');

  protected readonly label = computed(
    () => this.translations()[this.data.entity.name] || this.data.entity.name
  );
  /** Root categories of the same classification, except the category itself. */
  protected readonly targets = computed(() =>
    this.data.categories.filter(
      category =>
        !category.parentId &&
        category.id !== this.data.entity.id &&
        category.classification === this.data.entity.classification
    )
  );
  /** Categories with subcategories cannot become a subcategory. */
  protected readonly hasChildren = computed(() =>
    this.data.categories.some(
      category => category.parentId === this.data.entity.id
    )
  );
  protected readonly unchanged = computed(
    () => this.target() === (this.data.entity.parentId ?? ROOT)
  );

  move() {
    const target = this.target();
    this.service
      .move(
        this.data.entity.id,
        createPayload({ parentId: target === ROOT ? null : target })
      )
      .pipe(indicate(this.loading.set))
      .subscribe({
        next: () => this.dialogRef.close(true),
        error: (err: ApiError) => this.error.set(err.message),
      });
  }
}
