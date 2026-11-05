import { Component, computed, inject, signal } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { Icon } from '@vuestra/components/icon';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { NotificationBox } from '@vuestra/components/notification';
import { RadioButton, RadioGroup } from '@vuestra/components/radio-group';
import { ApiError } from '@vuestra/core/http';
import { translateObjectSignal, TranslocoDirective } from '@vuestra/core/i18n';
import { CategoryDto } from '@vuestra/finances/api';
import { CategoriesApiService } from '@vuestra/finances/data-access';
import { TransactionCategory } from '@vuestra/finances/ui';
import { indicate } from '@vuestra/utilities/rxjs';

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
      <div icon="drive_file_move" vx-dialog-title>
        {{ t('move-category-title', { name: label() }) }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-3">
          @if (error()) {
            <vx-notification-box type="error">
              {{ error() }}
            </vx-notification-box>
          }

          @if (hasChildren()) {
            <vx-notification-box type="info">
              {{ t('move-category-has-children') }}
            </vx-notification-box>
          }

          <span class="text-muted-foreground text-xs" id="move-category-target">
            {{ t('move-category-hint') }}
          </span>
          <vx-radio-group
            ariaLabelledby="move-category-target"
            [(value)]="target"
          >
            <vx-radio-button [value]="root">
              {{ t('move-category-to-root') }}
            </vx-radio-button>
            @if (!hasChildren()) {
              @for (category of targets(); track category.id) {
                <vx-radio-button [value]="category.id">
                  <transaction-category [category]="category" />
                </vx-radio-button>
              }
            }
          </vx-radio-group>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="loading()"
          (click)="dialogRef.close(false)"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="button"
          vx-button
          [disabled]="loading() || unchanged()"
          [loading]="loading()"
          (click)="move()"
        >
          <vx-icon>drive_file_move</vx-icon>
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
