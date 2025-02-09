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
import { NotificationComponent } from '@eam-js/components/notification';
import { CategoryDto } from '@eam-js/finances/api';
import { CreateCategoryDialogComponent } from '../create-category-dialog/create-category-dialog.component';
import { CategoryComponent } from '../ui/category/category.component';
import { CategoriesStore } from './categories.store';

@Component({
  imports: [
    MatButton,
    MatCardModule,
    MatDivider,
    MatIcon,
    MatIconButton,
    MatMiniFabButton,
    CategoryComponent,
    NotificationComponent,
  ],
  selector: 'categories-management',
  templateUrl: './categories-management.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CategoriesStore],
})
export class CategoriesManagementComponent {
  #store = inject(CategoriesStore);
  #dialogService = inject(MatDialog);

  categories = this.#store.entities;
  error = this.#store.error;

  constructor() {
    effect(() =>
      this.#store.selectedCategory()
        ? this.modifyCategory(this.#store.selectedCategory()!)
        : void 0
    );
  }

  onSelectCategory(category: CategoryDto) {
    this.#store.selectCategory(category);
  }

  addCategory() {
    this.#dialogService
      .open<CreateCategoryDialogComponent>(CreateCategoryDialogComponent, {
        width: '500px',
        disableClose: true,
      })
      .afterClosed()
      .subscribe(() => this.#store.load({}));
  }

  modifyCategory(category: CategoryDto) {
    this.#dialogService
      .open<CreateCategoryDialogComponent>(CreateCategoryDialogComponent, {
        width: '500px',
        data: { category },
        disableClose: true,
      })
      .afterClosed()
      .subscribe(() => {
        this.#store.deselectCategory();
        this.#store.load({});
      });
  }

  refresh() {
    this.#store.load({});
  }
}
