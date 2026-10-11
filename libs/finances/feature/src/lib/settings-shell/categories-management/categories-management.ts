import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
} from '@angular/core';
import { MatMenuModule } from '@angular/material/menu';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Dialog } from '@eam-js/components/dialog';
import { Divider } from '@eam-js/components/divider';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { Icon } from '@eam-js/components/icon';
import { NotificationBox } from '@eam-js/components/notification';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { createPayload } from '@eam-js/core/processes';
import { CategoryDto } from '@eam-js/finances/api';
import { TransactionCategory } from '@eam-js/finances/ui';
import { truthy } from '@eam-js/utilities/rxjs';
import { CategoriesStore } from '../../categories.store';
import {
  CreateCategoryDialog,
  CreateCategoryDialogData,
} from '../../create-category-dialog';
import {
  ReplaceCategoryDialog,
  type ReplaceCategoryDialogData,
} from '../../replace-category-dialog';

@Component({
  selector: 'categories-management',
  imports: [
    MatMenuModule,
    TranslocoDirective,
    Button,
    CardImports,
    Divider,
    Icon,
    EmptyState,
    HeadingActionsPortalComponent,
    NotificationBox,
    SkeletonComponent,
    TransactionCategory,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <vx-heading-actions-portal id="finances-shell-actions__portal">
        <button vx-button [matMenuTriggerFor]="generalMenu">
          <vx-icon>more_horiz</vx-icon>
        </button>
        <mat-menu #generalMenu="matMenu">
          <button mat-menu-item (click)="onDeleteAll()">
            <vx-icon>delete</vx-icon>
            <span>{{ t('sec-settings.delete-all-categories') }}</span>
          </button>
        </mat-menu>
        <button vx-button (click)="onCreate()">
          <vx-icon>add</vx-icon> {{ t('sec-settings.add-category') }}
        </button>
        <button vx-button (click)="onRefresh()">
          <vx-icon>refresh</vx-icon>
        </button>
      </vx-heading-actions-portal>

      @if (query.isError()) {
        <vx-notification-box type="error">
          {{ error() }}
        </vx-notification-box>
      } @else if (query.isSuccess()) {
        <vx-card>
          <vx-card-content>
            @if (entities().length === 0) {
              <vx-empty-state
                icon="category"
                [text]="t('sec-settings.no-categories-description')"
                [title]="t('sec-settings.no-categories')"
              >
                <div class="flex gap-2" slot="actions">
                  <button vx-button (click)="onInitializeDefaultCategories()">
                    {{ t('sec-settings.use-default-categories') }}
                  </button>
                  <button vx-button (click)="onCreate()">
                    <vx-icon>add</vx-icon>
                    {{ t('sec-settings.add-category') }}
                  </button>
                </div>
              </vx-empty-state>
            } @else {
              <mat-menu #itemMenu="matMenu">
                <ng-template let-category="category" matMenuContent>
                  <button mat-menu-item (click)="onSelect(category)">
                    <vx-icon>edit</vx-icon>
                    <span>{{ t('sec-settings.edit-category') }}</span>
                  </button>
                  <button mat-menu-item (click)="onReplace(category)">
                    <vx-icon>swap_horiz</vx-icon>
                    <span>{{ t('sec-settings.replace-category') }}</span>
                  </button>
                  <button mat-menu-item (click)="onDelete(category)">
                    <vx-icon>delete</vx-icon>
                    <span>{{ t('sec-settings.delete-category') }}</span>
                  </button>
                </ng-template>
              </mat-menu>
              @for (category of entities(); track category.id) {
                <div class="flex items-center justify-between">
                  <transaction-category [category]="category" />

                  <button
                    vx-button
                    [matMenuTriggerData]="{ category }"
                    [matMenuTriggerFor]="itemMenu"
                  >
                    <vx-icon>more_horiz</vx-icon>
                  </button>
                </div>

                @if (!$last) {
                  <vx-divider />
                }
              }
            }
          </vx-card-content>
        </vx-card>
      } @else if (query.isLoading()) {
        <vx-card>
          <vx-card-content>
            @for (i of [1, 2, 3, 4, 5, 6, 7, 8]; track i) {
              <div class="flex items-center justify-between">
                <vx-skeleton height="26px" type="vx-badge" width="200px" />
                <vx-skeleton size="40px" type="circle" />
              </div>

              @if (!$last) {
                <vx-divider />
              }
            }
          </vx-card-content>
        </vx-card>
      }
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CategoriesStore],
})
export class CategoriesManagement {
  private readonly dialogService = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly store = inject(CategoriesStore);

  protected readonly query = this.store.categories;
  protected readonly entities = this.store.entities;
  protected readonly error = this.store.error;

  constructor() {
    effect(() => {
      const selectedEntity = this.store.selectedEntity();
      if (selectedEntity) {
        this.onModify(selectedEntity);
      }
    });
  }

  onCreate() {
    this.dialogService
      .open<boolean, CreateCategoryDialogData>(CreateCategoryDialog)
      .closed.pipe(truthy())
      .subscribe(() => this.store.reload());
  }

  onSelect(entity: CategoryDto) {
    this.store.selectEntity(entity);
  }

  onRefresh() {
    this.store.reload();
  }

  onModify(entity: CategoryDto) {
    this.dialogService
      .open<boolean, CreateCategoryDialogData>(CreateCategoryDialog, {
        data: { entity },
      })
      .closed.subscribe(result => {
        this.store.deselectEntity();
        if (result) {
          this.store.reload();
        }
      });
  }

  onReplace(entity: CategoryDto) {
    this.dialogService
      .open<boolean, ReplaceCategoryDialogData>(ReplaceCategoryDialog, {
        data: { entity },
      })
      .closed.subscribe(result => {
        this.store.deselectEntity();
        if (result) {
          this.store.reload();
        }
      });
  }

  onDelete(entity: CategoryDto) {
    this.store.deleteCategoriesMutation.mutate(
      createPayload({ category: entity.id })
    );
  }

  onDeleteAll() {
    this.confirmationService
      .open({
        title: 'Delete all Categories',
        message: `Do you want to delete all categories?`,
      })
      .pipe(truthy())
      .subscribe(() =>
        this.store.deleteCategoriesMutation.mutate(createPayload({}))
      );
  }

  onInitializeDefaultCategories() {
    this.store.defaultCategoryMutation.mutate();
  }
}
