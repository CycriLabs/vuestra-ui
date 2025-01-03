import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CategoryDto } from '@eam-js/finances/api';
import { CategoryComponent } from '../ui/category/category.component';
import { CategoriesStore } from './categories.store';

@Component({
  imports: [CategoryComponent],
  selector: 'categories-management',
  templateUrl: './categories-management.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CategoriesStore],
})
export class CategoriesManagementComponent {
  #store = inject(CategoriesStore);

  categories = this.#store.entities;

  onSelectCategory(category: CategoryDto) {
    this.#store.selectCategory(category);
  }
}
