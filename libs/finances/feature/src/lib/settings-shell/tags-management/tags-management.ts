import { Component, effect, inject } from '@angular/core';
import { Avatar } from '@vuestra/components/avatar';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Dialog } from '@vuestra/components/dialog';
import { Divider } from '@vuestra/components/divider';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { NotificationBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TagDto } from '@vuestra/finances/api';
import { truthy } from '@vuestra/utilities/rxjs';
import { CreateTagDialog, CreateTagDialogData } from '../../create-tag-dialog';
import { TagsStore } from './tags.store';

@Component({
  selector: 'tags-management',
  imports: [
    TranslocoDirective,
    Avatar,
    Button,
    CardImports,
    Divider,
    EmptyState,
    Icon,
    FeatureShellActions,
    NotificationBox,
    SkeletonComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <ng-container *vxShellActions>
        <button vx-button (click)="onCreate()">
          <vx-icon>add</vx-icon> {{ t('sec-settings.add-tag') }}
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
                icon="sell"
                [text]="t('sec-settings.no-tags-description')"
                [title]="t('sec-settings.no-tags')"
              >
                <div class="flex gap-2" slot="actions">
                  <button vx-button (click)="onCreate()">
                    <vx-icon>add</vx-icon>
                    {{ t('sec-settings.add-tag') }}
                  </button>
                </div>
              </vx-empty-state>
            } @else {
              @for (tag of entities(); track tag.id) {
                <div class="flex items-center justify-between">
                  <div>
                    <vx-avatar
                      shape="circle"
                      shortLabel="true"
                      [color]="tag.color"
                      [label]="tag.name"
                    />
                    {{ tag.name }}
                  </div>

                  <button
                    vx-button
                    [attr.aria-label]="t('actions.details')"
                    (click)="onSelect(tag)"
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
  providers: [TagsStore],
})
export class TagsManagement {
  private readonly store = inject(TagsStore);
  private readonly dialogService = inject(Dialog);

  protected readonly query = this.store.tags;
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
      .open<boolean, void>(CreateTagDialog)
      .closed.pipe(truthy())
      .subscribe(() => this.store.reload());
  }

  onSelect(entity: TagDto) {
    this.store.selectEntity(entity);
  }

  onRefresh() {
    this.store.reload();
  }

  onModify(entity: TagDto) {
    this.dialogService
      .open<boolean, CreateTagDialogData>(CreateTagDialog, {
        data: { entity },
      })
      .closed.subscribe(result => {
        this.store.deselectEntity();
        if (result) {
          this.store.reload();
        }
      });
  }
}
