import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
} from '@angular/core';
import {
  MatButton,
  MatIconButton,
  MatMiniFabButton,
} from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { NotificationComponent } from '@eam-js/components/notification';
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
    TranslocoDirective,
    MatButton,
    MatCardModule,
    MatDialogModule,
    MatDivider,
    MatIcon,
    MatIconButton,
    MatMiniFabButton,
    MatMenuModule,
    TransactionCategory,
    EmptyState,
    HeadingActionsPortalComponent,
    NotificationComponent,
    SkeletonComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <eamx-heading-actions-portal id="finances-shell-actions__portal">
        <button mat-icon-button [matMenuTriggerFor]="generalMenu">
          <mat-icon>more_horiz</mat-icon>
        </button>
        <mat-menu #generalMenu="matMenu">
          <button mat-menu-item (click)="onDeleteAll()">
            <mat-icon>delete</mat-icon>
            <span>{{ t('sec-settings.delete-all-categories') }}</span>
          </button>
        </mat-menu>
        <button mat-flat-button (click)="onCreate()">
          <mat-icon>add</mat-icon> {{ t('sec-settings.add-category') }}
        </button>
        <button mat-mini-fab (click)="onRefresh()">
          <mat-icon>refresh</mat-icon>
        </button>
      </eamx-heading-actions-portal>

      @if (query.isError()) {
        <eamx-notification type="error"> {{ error() }} </eamx-notification>
      } @else if (query.isSuccess()) {
        <mat-card appearance="outlined">
          <mat-card-content>
            @if (entities().length === 0) {
              <eamx-empty-state
                icon="category"
                [text]="t('sec-settings.no-categories-description')"
                [title]="t('sec-settings.no-categories')"
              >
                <div class="d-flex gap-2" slot="actions">
                  <button mat-button (click)="onInitializeDefaultCategories()">
                    {{ t('sec-settings.use-default-categories') }}
                  </button>
                  <button mat-stroked-button (click)="onCreate()">
                    <mat-icon>add</mat-icon>
                    {{ t('sec-settings.add-category') }}
                  </button>
                </div>
              </eamx-empty-state>
            } @else {
              <mat-menu #itemMenu="matMenu">
                <ng-template let-category="category" matMenuContent>
                  <button mat-menu-item (click)="onSelect(category)">
                    <mat-icon>edit</mat-icon>
                    <span>{{ t('sec-settings.edit-category') }}</span>
                  </button>
                  <button mat-menu-item (click)="onReplace(category)">
                    <mat-icon>swap_horiz</mat-icon>
                    <span>{{ t('sec-settings.replace-category') }}</span>
                  </button>
                  <button mat-menu-item (click)="onDelete(category)">
                    <mat-icon>delete</mat-icon>
                    <span>{{ t('sec-settings.delete-category') }}</span>
                  </button>
                </ng-template>
              </mat-menu>
              @for (category of entities(); track category.id) {
                <div class="d-flex justify-content-between align-items-center">
                  <transaction-category [category]="category" />

                  <button
                    mat-icon-button
                    [matMenuTriggerData]="{ category }"
                    [matMenuTriggerFor]="itemMenu"
                  >
                    <mat-icon>more_horiz</mat-icon>
                  </button>
                </div>

                @if (!$last) {
                  <mat-divider class="my-2 divider" />
                }
              }
            }
          </mat-card-content>
        </mat-card>
      } @else if (query.isLoading()) {
        <mat-card appearance="outlined">
          <mat-card-content>
            @for (i of [1, 2, 3, 4, 5, 6, 7, 8]; track i) {
              <div class="d-flex justify-content-between align-items-center">
                <eamx-skeleton height="26px" type="eamx-badge" width="200px" />
                <eamx-skeleton size="40px" type="circle" />
              </div>

              @if (!$last) {
                <mat-divider class="my-2 divider" />
              }
            }
          </mat-card-content>
        </mat-card>
      }
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CategoriesStore],
})
export class CategoriesManagement {
  private readonly dialogService = inject(MatDialog);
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
      .open<CreateCategoryDialog, CreateCategoryDialogData, boolean>(
        CreateCategoryDialog
      )
      .afterClosed()
      .pipe(truthy())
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
      .open<CreateCategoryDialog, CreateCategoryDialogData, boolean>(
        CreateCategoryDialog,
        {
          data: { entity },
        }
      )
      .afterClosed()
      .subscribe(result => {
        this.store.deselectEntity();
        if (result) {
          this.store.reload();
        }
      });
  }

  onReplace(entity: CategoryDto) {
    this.dialogService
      .open<ReplaceCategoryDialog, ReplaceCategoryDialogData, boolean>(
        ReplaceCategoryDialog,
        {
          data: { entity },
        }
      )
      .afterClosed()
      .subscribe(result => {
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
