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
import { InstitutionDto } from '@vuestra/finances/api';
import { truthy } from '@vuestra/utilities/rxjs';
import {
  CreateInstitutionDialog,
  CreateInstitutionDialogData,
} from '../../create-institution-dialog';
import { InstitutionsStore } from './institutions.store';

@Component({
  selector: 'institutions-management',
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
          <vx-icon>add</vx-icon> {{ t('sec-settings.add-institution') }}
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
                icon="apartment"
                [text]="t('sec-settings.no-institutions-description')"
                [title]="t('sec-settings.no-institutions')"
              >
                <div class="flex gap-2" slot="actions">
                  <button vx-button (click)="onCreate()">
                    <vx-icon>add</vx-icon>
                    {{ t('sec-settings.add-institution') }}
                  </button>
                </div>
              </vx-empty-state>
            } @else {
              @for (entity of entities(); track entity.id) {
                <div class="flex items-center justify-between">
                  <div>
                    <vx-avatar
                      shape="circle"
                      shortLabel="true"
                      [color]="entity.color"
                      [image]="entity.iconUrl ?? undefined"
                      [label]="entity.name"
                    />
                    {{ entity.name }}
                  </div>

                  <button
                    vx-button
                    [attr.aria-label]="t('actions.details')"
                    (click)="onSelect(entity)"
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
  providers: [InstitutionsStore],
})
export class InstitutionsManagement {
  private readonly store = inject(InstitutionsStore);
  private readonly dialogService = inject(Dialog);

  protected readonly query = this.store.institutions;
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
      .open<boolean, CreateInstitutionDialogData>(CreateInstitutionDialog)
      .closed.pipe(truthy())
      .subscribe(() => this.store.reload());
  }

  onSelect(entity: InstitutionDto) {
    this.store.selectEntity(entity);
  }

  onRefresh() {
    this.store.reload();
  }

  onModify(entity: InstitutionDto) {
    this.dialogService
      .open<boolean, CreateInstitutionDialogData>(CreateInstitutionDialog, {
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
