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
import { AvatarComponent } from '@eam-js/components/avatar';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { NotificationComponent } from '@eam-js/components/notification';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { MerchantDto } from '@eam-js/finances/api';
import { truthy } from '@eam-js/utilities/rxjs';
import {
  CreateMerchantDialogComponent,
  CreateMerchantDialogComponentData,
} from '../../create-merchant-dialog';
import { MerchantsStore } from './merchants.store';

@Component({
  imports: [
    TranslocoDirective,
    MatButton,
    MatCardModule,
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
  templateUrl: './merchants-management.html',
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
      .open<
        CreateMerchantDialogComponent,
        CreateMerchantDialogComponentData,
        boolean
      >(CreateMerchantDialogComponent)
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
      .open<
        CreateMerchantDialogComponent,
        CreateMerchantDialogComponentData,
        boolean
      >(CreateMerchantDialogComponent, {
        data: { entity },
      })
      .afterClosed()
      .subscribe(result => {
        this.store.deselectEntity();
        if (result) {
          this.store.reload();
        }
      });
  }
}
