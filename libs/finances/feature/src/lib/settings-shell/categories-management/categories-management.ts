import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, effect, inject, Injector } from '@angular/core';
import { createPayload } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Dialog } from '@eam-js/components/dialog';
import { Divider } from '@eam-js/components/divider';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { Icon } from '@eam-js/components/icon';
import { MenuImports } from '@eam-js/components/menu';
import { NotificationBox } from '@eam-js/components/notification';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { CategoryDto } from '@eam-js/finances/api';
import { buildCategoryTree, TransactionCategory } from '@eam-js/finances/ui';
import { truthy } from '@eam-js/utilities/rxjs';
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
    HeadingActionsPortalComponent,
    MenuImports,
    NotificationBox,
    SkeletonComponent,
    TransactionCategory,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <eamx-heading-actions-portal id="finances-shell-actions__portal">
        <button eamx-button [eamxMenuTrigger]="generalMenu">
          <eamx-icon>more_horiz</eamx-icon>
        </button>

        <eamx-menu #generalMenu="ngMenu">
          <button eamxMenuItem value="delete" (click)="onDeleteAll()">
            <eamx-icon>delete</eamx-icon>
            <span>{{ t('sec-settings.delete-all-categories') }}</span>
          </button>
        </eamx-menu>

        <button eamx-button (click)="onCreate(null)">
          <eamx-icon>add</eamx-icon> {{ t('sec-settings.add-category') }}
        </button>

        <button eamx-button (click)="onRefresh()">
          <eamx-icon>refresh</eamx-icon>
        </button>
      </eamx-heading-actions-portal>

      @if (query.isError()) {
        <eamx-notification-box type="error">
          {{ error() }}
        </eamx-notification-box>
      } @else if (query.isSuccess()) {
        <eamx-card>
          <eamx-card-content>
            @if (entities().length === 0) {
              <eamx-empty-state
                icon="category"
                [text]="t('sec-settings.no-categories-description')"
                [title]="t('sec-settings.no-categories')"
              >
                <div class="flex gap-2" slot="actions">
                  <button eamx-button (click)="onInitializeDefaultCategories()">
                    {{ t('sec-settings.use-default-categories') }}
                  </button>
                  <button eamx-button (click)="onCreate(null)">
                    <eamx-icon>add</eamx-icon>
                    {{ t('sec-settings.add-category') }}
                  </button>
                </div>
              </eamx-empty-state>
            } @else {
              @for (group of groups(); track group.classification) {
                <span
                  class="eamx-text-muted-xs mb-1 block uppercase"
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
                    <eamx-divider />
                  }
                }
              }
            }

            <ng-template #row let-category let-root="root">
              <div class="flex items-center justify-between py-1">
                <transaction-category [category]="category" />

                <button eamx-button variant="none" [eamxMenuTrigger]="itemMenu">
                  <eamx-icon>more_horiz</eamx-icon>
                </button>

                <eamx-menu #itemMenu="ngMenu">
                  <ng-template ngMenuContent>
                    <button
                      eamxMenuItem
                      value="edit"
                      (click)="onSelect(category)"
                    >
                      <eamx-icon>edit</eamx-icon>
                      <span>{{ t('sec-settings.edit-category') }}</span>
                    </button>
                    @if (root) {
                      <button
                        eamxMenuItem
                        value="add-subcategory"
                        (click)="onCreate(category)"
                      >
                        <eamx-icon>add</eamx-icon>
                        <span>{{ t('sec-settings.add-subcategory') }}</span>
                      </button>
                    }
                    <button
                      eamxMenuItem
                      value="move"
                      (click)="onMove(category)"
                    >
                      <eamx-icon>drive_file_move</eamx-icon>
                      <span>{{ t('sec-settings.move-category') }}</span>
                    </button>
                    <button
                      eamxMenuItem
                      value="replace"
                      (click)="onReplace(category)"
                    >
                      <eamx-icon>swap_horiz</eamx-icon>
                      <span>{{ t('sec-settings.replace-category') }}</span>
                    </button>
                    <button
                      eamxMenuItem
                      value="delete"
                      variant="destructive"
                      (click)="onDelete(category)"
                    >
                      <eamx-icon>delete</eamx-icon>
                      <span>{{ t('sec-settings.delete-category') }}</span>
                    </button>
                  </ng-template>
                </eamx-menu>
              </div>
            </ng-template>
          </eamx-card-content>
        </eamx-card>
      } @else if (query.isLoading()) {
        <eamx-card>
          <eamx-card-content>
            @for (i of [1, 2, 3, 4, 5, 6, 7, 8]; track i) {
              <div class="flex items-center justify-between">
                <eamx-skeleton height="26px" type="eamx-badge" width="200px" />
                <eamx-skeleton size="40px" type="circle" />
              </div>

              @if (!$last) {
                <eamx-divider />
              }
            }
          </eamx-card-content>
        </eamx-card>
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
