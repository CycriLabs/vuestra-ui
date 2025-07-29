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
    NotificationComponent,
  ],
  selector: 'categories-management',
  templateUrl: './categories-management.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CategoriesStore],
})
export class CategoriesManagementComponent {
  private readonly store = inject(CategoriesStore);
  private readonly dialogService = inject(MatDialog);

  protected readonly categories = this.store.entities;
  protected readonly error = this.store.error;

  constructor() {
    effect(() =>
      this.store.selectedEntity()
        ? this.modifyCategory(this.store.selectedEntity()!)
        : void 0
    );
  }

  onSelectCategory(category: CategoryDto) {
    this.store.selectEntity(category);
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
