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
import { MatDialog } from '@angular/material/dialog';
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
import { CategoryComponent } from '@eam-js/finances/ui';
import { truthy } from '@eam-js/utilities/rxjs';
import { CategoriesStore } from '../../categories.store';
import {
  CreateCategoryDialogComponent,
  CreateCategoryDialogComponentData,
} from '../../create-category-dialog';
import {
  ReplaceCategoryDialog,
  type ReplaceCategoryDialogData,
} from '../../replace-category-dialog';

@Component({
  imports: [
    TranslocoDirective,
    MatButton,
    MatCardModule,
    MatDivider,
    MatIcon,
    MatIconButton,
    MatMiniFabButton,
    MatMenuModule,
    CategoryComponent,
    EmptyState,
    HeadingActionsPortalComponent,
    NotificationComponent,
    SkeletonComponent,
  ],
  templateUrl: './categories-management.html',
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
      .open<
        CreateCategoryDialogComponent,
        CreateCategoryDialogComponentData,
        boolean
      >(CreateCategoryDialogComponent)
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
      .open<
        CreateCategoryDialogComponent,
        CreateCategoryDialogComponentData,
        boolean
      >(CreateCategoryDialogComponent, {
        data: { entity },
      })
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
