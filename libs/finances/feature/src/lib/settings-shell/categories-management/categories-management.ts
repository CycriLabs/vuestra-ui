import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, effect, inject, Injector } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { Divider } from '@vuestra/components/divider';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { NotificationBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { CategoryDto } from '@vuestra/finances/api';
import { buildCategoryTree, TransactionCategory } from '@vuestra/finances/ui';
import { truthy } from '@vuestra/utilities/rxjs';
import { CategoriesStore } from '../../categories.store';
import {
  CreateCategoryDialog,
  CreateCategoryDialogData,
} from '../../create-category-dialog';
import {
  MoveCategoryDialog,
  MoveCategoryDialogData,
} from '../../move-category-dialog';
import {
  ReplaceCategoryDialog,
  type ReplaceCategoryDialogData,
} from '../../replace-category-dialog';

@Component({
  selector: 'categories-management',
  imports: [
    NgTemplateOutlet,
    TranslocoDirective,
    Button,
    CardImports,
    Divider,
    EmptyState,
    Icon,
    FeatureShellActions,
    MenuImports,
    NotificationBox,
    SkeletonComponent,
    TransactionCategory,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <ng-container *vxShellActions>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('actions.more')"
          [vxMenuTrigger]="generalMenu"
        >
          <vx-icon>more_horiz</vx-icon>
        </button>

        <vx-menu #generalMenu="ngMenu">
          <button value="delete" vxMenuItem (click)="onDeleteAll()">
            <vx-icon>delete</vx-icon>
            <span>{{ t('sec-settings.delete-all-categories') }}</span>
          </button>
        </vx-menu>

        <button vx-button (click)="onCreate(null)">
          <vx-icon>add</vx-icon> {{ t('sec-settings.add-category') }}
        </button>

        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('actions.refresh')"
          (click)="onRefresh()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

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
                  <button vx-button (click)="onCreate(null)">
                    <vx-icon>add</vx-icon>
                    {{ t('sec-settings.add-category') }}
                  </button>
                </div>
              </vx-empty-state>
            } @else {
              @for (group of groups(); track group.classification) {
                <span
                  class="text-muted-foreground mb-1 block text-xs uppercase"
                  [class.mt-4]="!$first"
                >
                  {{ t('category-classifications.' + group.classification) }}
                </span>
                @for (node of group.nodes; track node.category.id) {
                  <ng-container
                    [ngTemplateOutlet]="row"
                    [ngTemplateOutletContext]="{
                      $implicit: node.category,
                      root: true,
                    }"
                  />
                  @for (child of node.children; track child.id) {
                    <div class="ml-6 border-l pl-3">
                      <ng-container
                        [ngTemplateOutlet]="row"
                        [ngTemplateOutletContext]="{
                          $implicit: child,
                          root: false,
                        }"
                      />
                    </div>
                  }
                  @if (!$last) {
                    <vx-divider />
                  }
                }
              }
            }

            <ng-template #row let-category let-root="root">
              <div class="flex items-center justify-between py-1">
                <transaction-category [category]="category" />

                <button
                  variant="none"
                  vx-button
                  [attr.aria-label]="t('actions.more')"
                  [vxMenuTrigger]="itemMenu"
                >
                  <vx-icon>more_horiz</vx-icon>
                </button>

                <vx-menu #itemMenu="ngMenu">
                  <ng-template ngMenuContent>
                    <button
                      value="edit"
                      vxMenuItem
                      (click)="onSelect(category)"
                    >
                      <vx-icon>edit</vx-icon>
                      <span>{{ t('sec-settings.edit-category') }}</span>
                    </button>
                    @if (root) {
                      <button
                        value="add-subcategory"
                        vxMenuItem
                        (click)="onCreate(category)"
                      >
                        <vx-icon>add</vx-icon>
                        <span>{{ t('sec-settings.add-subcategory') }}</span>
                      </button>
                    }
                    <button value="move" vxMenuItem (click)="onMove(category)">
                      <vx-icon>drive_file_move</vx-icon>
                      <span>{{ t('sec-settings.move-category') }}</span>
                    </button>
                    <button
                      value="replace"
                      vxMenuItem
                      (click)="onReplace(category)"
                    >
                      <vx-icon>swap_horiz</vx-icon>
                      <span>{{ t('sec-settings.replace-category') }}</span>
                    </button>
                    <button
                      value="delete"
                      variant="destructive"
                      vxMenuItem
                      (click)="onDelete(category)"
                    >
                      <vx-icon>delete</vx-icon>
                      <span>{{ t('sec-settings.delete-category') }}</span>
                    </button>
                  </ng-template>
                </vx-menu>
              </div>
            </ng-template>
          </vx-card-content>
        </vx-card>
      } @else if (query.isLoading()) {
        <vx-card>
          <vx-card-content>
            @for (i of [1, 2, 3, 4, 5, 6, 7, 8]; track i) {
              <div class="flex items-center justify-between">
                <vx-skeleton height="26px" type="vx-tag" width="200px" />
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
  providers: [CategoriesStore],
})
export class CategoriesManagement {
  private readonly dialogService = inject(Dialog);
  private readonly injector = inject(Injector);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly store = inject(CategoriesStore);

  protected readonly query = this.store.categories;
  protected readonly entities = this.store.entities;
  protected readonly error = this.store.error;
  protected readonly groups = computed(() =>
    buildCategoryTree(this.entities())
  );

  constructor() {
    effect(() => {
      const selectedEntity = this.store.selectedEntity();
      if (selectedEntity) {
        this.onModify(selectedEntity);
      }
    });
  }

  onCreate(parent: CategoryDto | null) {
    this.dialogService
      .open<boolean, CreateCategoryDialogData>(CreateCategoryDialog, {
        data: { entity: null, parent },
        injector: this.injector,
      })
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
        // keeps the translation scope of the page for the category names
        injector: this.injector,
      })
      .closed.subscribe(result => {
        this.store.deselectEntity();
        if (result) {
          this.store.reload();
        }
      });
  }

  onMove(entity: CategoryDto) {
    this.dialogService
      .open<boolean, MoveCategoryDialogData>(MoveCategoryDialog, {
        data: { entity, categories: this.entities() },
        // keeps the translation scope of the page for the category names
        injector: this.injector,
        width: '480px',
      })
      .closed.pipe(truthy())
      .subscribe(() => this.store.reload());
  }

  onReplace(entity: CategoryDto) {
    this.dialogService
      .open<boolean, ReplaceCategoryDialogData>(ReplaceCategoryDialog, {
        data: { entity },
        // keeps the translation scope of the page for the category names
        injector: this.injector,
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
        title: 'finances.sec-settings.delete-all-categories-title',
        message: 'finances.sec-settings.delete-all-categories-message',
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
