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
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { AvatarComponent } from '@eam-js/components/avatar';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { NotificationComponent } from '@eam-js/components/notification';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { AccountDto, AccountStatus } from '@eam-js/finances/api';
import { truthy } from '@eam-js/utilities/rxjs';
import { AccountsStore } from '../../accounts.store';
import {
  CreateAccountDialog,
  CreateAccountDialogData,
} from '../../create-account-dialog';

@Component({
  selector: 'portfolio-management',
  imports: [
    TranslocoDirective,
    MatButton,
    MatCardModule,
    MatDialogModule,
    MatDivider,
    MatIcon,
    MatIconButton,
    MatSlideToggle,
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
          <mat-icon>add</mat-icon> {{ t('sec-settings.add-account') }}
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
                icon="wallet"
                [text]="t('sec-settings.no-accounts-description')"
                [title]="t('sec-settings.no-accounts')"
              >
                <div class="d-flex gap-2" slot="actions">
                  <button mat-stroked-button (click)="onCreate()">
                    <mat-icon>add</mat-icon>
                    {{ t('sec-settings.add-account') }}
                  </button>
                </div>
              </eamx-empty-state>
            } @else {
              @for (entity of entities(); track entity.id) {
                <div class="d-flex align-items-center">
                  <div class="mr-2">
                    <eamx-avatar
                      shape="circle"
                      [label]="entity.name"
                      [shortLabel]="true"
                    />
                  </div>

                  <div class="d-flex flex-column flex-grow-1">
                    <span class="mat-body-strong">{{ entity.name }}</span>
                    <span>{{ entity.description || '&nbsp;' }}</span>
                  </div>

                  <mat-slide-toggle
                    [checked]="entity.status === 'ACTIVE'"
                    (change)="onStatusChange(entity)"
                  />

                  <button mat-icon-button (click)="onSelect(entity)">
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
})
export class PortfolioManagement {
  private readonly dialogService = inject(MatDialog);
  private readonly store = inject(AccountsStore);

  protected readonly query = this.store.accounts;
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
      .open<CreateAccountDialog, void, boolean>(CreateAccountDialog)
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.store.reload());
  }

  onSelect(entity: AccountDto) {
    this.store.selectEntity(entity);
  }

  onRefresh() {
    this.store.reload();
  }

  onModify(entity: AccountDto) {
    this.dialogService
      .open<CreateAccountDialog, CreateAccountDialogData, boolean>(
        CreateAccountDialog,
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

  onStatusChange(entity: AccountDto) {
    this.store.statusMutation.mutate({
      id: entity.id,
      payload: {
        status:
          entity.status === 'ACTIVE'
            ? AccountStatus.INACTIVE
            : AccountStatus.ACTIVE,
      },
    });
  }
}
