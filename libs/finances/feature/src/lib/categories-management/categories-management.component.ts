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
import { CreateCategoryDialogComponent } from '../create-category-dialog/create-category-dialog.component';
import { CategoriesStore } from './categories.store';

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
  selector: 'categories-management',
  templateUrl: './categories-management.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CategoriesStore],
})
export class CategoriesManagementComponent {
  private readonly dialogService = inject(MatDialog);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly store = inject(CategoriesStore);

  protected readonly query = this.store.categories;
  protected readonly categories = this.store.entities;
  protected readonly error = this.store.error;

  constructor() {
    effect(() => {
      const selectedCategory = this.store.selectedEntity();
      if (selectedCategory) {
        this.modifyCategory(selectedCategory);
      }
    });
  }

  onSelectCategory(category: CategoryDto) {
    this.store.selectEntity(category);
  }

  onDeleteCategory(category: CategoryDto) {
    this.store.deleteCategoriesMutation.mutate(
      createPayload({ category: category.id })
    );
  }

  onInitializeDefaultCategories() {
    this.store.defaultCategoryMutation.mutate();
  }

  addCategory() {
    this.dialogService
      .open<CreateCategoryDialogComponent>(CreateCategoryDialogComponent, {
        width: '500px',
        disableClose: true,
      })
      .afterClosed()
      .subscribe(() => this.store.reload());
  }

  modifyCategory(category: CategoryDto) {
    this.dialogService
      .open<CreateCategoryDialogComponent>(CreateCategoryDialogComponent, {
        width: '500px',
        data: { category },
        disableClose: true,
      })
      .afterClosed()
      .subscribe(() => {
        this.store.deselectEntity();
        this.store.reload();
      });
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

  refresh() {
    this.store.reload();
  }
}
