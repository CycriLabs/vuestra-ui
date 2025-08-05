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
import { EmptyState } from '@eam-js/components/empty-state';
import { NotificationComponent } from '@eam-js/components/notification';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { CategoryDto } from '@eam-js/finances/api';
import { CategoryComponent } from '@eam-js/finances/ui';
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
    CategoryComponent,
    EmptyState,
    NotificationComponent,
    SkeletonComponent,
  ],
  selector: 'categories-management',
  templateUrl: './categories-management.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CategoriesStore],
})
export class CategoriesManagementComponent {
  private readonly store = inject(CategoriesStore);
  private readonly dialogService = inject(MatDialog);

  protected readonly query = this.store.categories;
  protected readonly categories = this.store.entities;
  protected readonly error = this.store.error;

  constructor() {
    effect(() => {
      const selectedCategory = this.store.selectedEntity();
      if (selectedCategory) {
        this.store.selectEntity(selectedCategory);
      }
    });
  }

  onSelectCategory(category: CategoryDto) {
    this.store.selectEntity(category);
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

  refresh() {
    this.store.reload();
  }
}
