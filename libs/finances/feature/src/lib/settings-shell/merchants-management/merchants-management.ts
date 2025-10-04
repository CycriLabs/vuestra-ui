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
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { AvatarComponent } from '@eam-js/components/avatar';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { NotificationComponent } from '@eam-js/components/notification';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { MerchantDto } from '@eam-js/finances/api';
import { truthy } from '@eam-js/utilities/rxjs';
import {
  CreateMerchantDialog,
  CreateMerchantDialogData,
} from '../../create-merchant-dialog';
import { MerchantsStore } from './merchants.store';

@Component({
  selector: 'merchants-management',
  imports: [
    TranslocoDirective,
    MatButton,
    MatCardModule,
    MatDialogModule,
    MatDivider,
    MatIcon,
    MatIconButton,
    MatMiniFabButton,
    AvatarComponent,
    EmptyState,
    HeadingActionsPortalComponent,
    NotificationComponent,
    SkeletonComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <eamx-heading-actions-portal id="finances-shell-actions__portal">
        <button mat-flat-button (click)="onCreate()">
          <mat-icon>add</mat-icon> {{ t('sec-settings.add-merchant') }}
        </button>
        <button mat-mini-fab (click)="onRefresh()">
          <mat-icon>refresh</mat-icon>
        </button>
      </eamx-heading-actions-portal>

      @if (query.isError()) {
        <eamx-notification type="error"> {{ error() }} </eamx-notification>
      } @else if (query.isSuccess()) {
        <mat-card appearance="outlined">
          <mat-card-content>
            @if (entities().length === 0) {
              <eamx-empty-state
                icon="point_of_sale"
                [text]="t('sec-settings.no-merchants-description')"
                [title]="t('sec-settings.no-merchants')"
              >
                <div class="d-flex gap-2" slot="actions">
                  <button mat-stroked-button (click)="onCreate()">
                    <mat-icon>add</mat-icon>
                    {{ t('sec-settings.add-merchant') }}
                  </button>
                </div>
              </eamx-empty-state>
            } @else {
              @for (merchant of entities(); track merchant.id) {
                <div class="d-flex justify-content-between align-items-center">
                  <div>
                    <eamx-avatar
                      shape="circle"
                      shortLabel="true"
                      [color]="merchant.color"
                      [label]="merchant.name"
                    />
                    {{ merchant.name }}
                  </div>

                  <button mat-icon-button (click)="onSelect(merchant)">
                    <mat-icon>more_horiz</mat-icon>
                  </button>
                </div>

                @if (!$last) {
                  <mat-divider class="my-2 divider" />
                }
              }
            }
          </mat-card-content>
        </mat-card>
      } @else if (query.isLoading()) {
        <mat-card appearance="outlined">
          <mat-card-content>
            @for (i of [1, 2, 3, 4, 5, 6, 7, 8]; track i) {
              <div class="d-flex justify-content-between align-items-center">
                <eamx-skeleton height="26px" type="eamx-badge" width="200px" />
                <eamx-skeleton size="40px" type="circle" />
              </div>

              @if (!$last) {
                <mat-divider class="my-2 divider" />
              }
            }
          </mat-card-content>
        </mat-card>
      }
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [MerchantsStore],
})
export class MerchantsManagement {
  private readonly store = inject(MerchantsStore);
  private readonly dialogService = inject(MatDialog);

  protected readonly query = this.store.merchants;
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
      .open<CreateMerchantDialog, CreateMerchantDialogData, boolean>(
        CreateMerchantDialog
      )
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.store.reload());
  }

  onSelect(entity: MerchantDto) {
    this.store.selectEntity(entity);
  }

  onRefresh() {
    this.store.reload();
  }

  onModify(entity: MerchantDto) {
    this.dialogService
      .open<CreateMerchantDialog, CreateMerchantDialogData, boolean>(
        CreateMerchantDialog,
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
}
